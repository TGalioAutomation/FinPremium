#!/usr/bin/env node

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const [appRootArg, frontendUrlArg] = process.argv.slice(2);

if (!appRootArg || !frontendUrlArg) {
  console.error('Usage: node scripts/discover-react-router-urls.mjs <app-root> <frontend-url>');
  process.exit(1);
}

const appRoot = path.resolve(appRootArg);
const frontendUrl = new URL(frontendUrlArg);
const requireFromApp = createRequire(path.join(appRoot, 'package.json'));
const ts = requireFromApp('typescript');
const routerFile = findRouterFile(appRoot);

if (!routerFile) {
  console.error(`No router file found under ${appRoot}`);
  process.exit(2);
}

const sourceText = fs.readFileSync(routerFile, 'utf8');
const sourceFile = ts.createSourceFile(routerFile, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const routes = [];

visitJsxChildren(sourceFile, []);

console.log('[react-router-urls]');
for (const route of dedupeRoutes(routes)) {
  const url = new URL(route.fullPath, frontendUrl).toString();
  console.log(
    `${url} path="${route.fullPath}" access=${route.access} kind=${route.kind} element="${route.element}" source="${relativeSource(
      route.sourceFile,
    )}:${route.line}"`,
  );
}

function findRouterFile(root) {
  const candidates = [
    'src/App.tsx',
    'src/App.jsx',
    'src/routes.tsx',
    'src/routes.jsx',
    'src/router.tsx',
    'src/router.jsx',
    'src/main.tsx',
    'src/main.jsx',
  ];

  for (const candidate of candidates) {
    const fullPath = path.join(root, candidate);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }

  return null;
}

function visitJsxChildren(node, parents) {
  if (ts.isJsxElement(node) && getTagName(node.openingElement.tagName) === 'Route') {
    const routeContext = createRouteContext(node, parents);
    if (routeContext) {
      const route = createEmittedRoute(routeContext, parents);
      if (route) {
        routes.push(route);
      }
      for (const child of node.children) {
        visitJsxChildren(child, [...parents, routeContext]);
      }
      return;
    }
  }

  if (ts.isJsxSelfClosingElement(node) && getTagName(node.tagName) === 'Route') {
    const routeContext = createRouteContext(node, parents);
    const route = routeContext ? createEmittedRoute(routeContext, parents) : null;
    if (route) {
      routes.push(route);
    }
    return;
  }

  ts.forEachChild(node, (child) => visitJsxChildren(child, parents));
}

function createRouteContext(node, parents) {
  const attrs = getRouteAttributes(node);
  const isIndex = attrs.index;
  const pathValue = attrs.path;
  const elementValue = attrs.element || '';

  if (!isIndex && !pathValue) {
    return null;
  }

  const fullPath = normalizeRoutePath(parents, pathValue, isIndex);
  if (!fullPath || fullPath.includes('*')) {
    return null;
  }

  return {
    pathValue,
    fullPath,
    element: collapseWhitespace(stripJsxDelimiters(elementValue) || 'unknown'),
    isIndex,
    sourceFile: node.getSourceFile().fileName,
    node,
  };
}

function createEmittedRoute(routeContext, parents) {
  if (routeContext.element.includes('PrivateRoute')) {
    return null;
  }

  const access = [...parents, routeContext].some((entry) => entry.element.includes('PrivateRoute')) ? 'private' : 'public';
  const kind = routeContext.isIndex ? 'index' : routeContext.pathValue === '*' ? 'wildcard' : 'path';
  const { line } = ts.getLineAndCharacterOfPosition(routeContext.node.getSourceFile(), routeContext.node.getStart());

  return {
    pathValue: routeContext.pathValue,
    fullPath: routeContext.fullPath,
    element: routeContext.element,
    access,
    kind,
    line: line + 1,
    sourceFile: routeContext.sourceFile,
  };
}

function getRouteAttributes(node) {
  const attributes = ts.isJsxElement(node)
    ? node.openingElement.attributes.properties
    : node.attributes.properties;

  const result = {
    path: '',
    element: '',
    index: false,
  };

  for (const attr of attributes) {
    if (!ts.isJsxAttribute(attr)) {
      continue;
    }

    const name = attr.name.text;
    if (name === 'index') {
      result.index = true;
      continue;
    }

    if (!attr.initializer) {
      continue;
    }

    if (ts.isStringLiteral(attr.initializer)) {
      result[name] = attr.initializer.text;
      continue;
    }

    result[name] = attr.initializer.getText();
  }

  return result;
}

function normalizeRoutePath(parents, pathValue, isIndex) {
  const parentPath = parents.length > 0 ? parents[parents.length - 1].fullPath : '/';

  if (isIndex) {
    return parentPath || '/';
  }

  if (!pathValue) {
    return parentPath || '/';
  }

  if (pathValue.startsWith('/')) {
    return pathValue;
  }

  const base = parentPath === '/' ? '' : parentPath;
  return `${base}/${pathValue}`.replace(/\/+/g, '/');
}

function getTagName(tagName) {
  if (ts.isIdentifier(tagName)) {
    return tagName.text;
  }
  return tagName.getText();
}

function stripJsxDelimiters(value) {
  if (value.startsWith('{') && value.endsWith('}')) {
    return value.slice(1, -1).trim();
  }
  return value;
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function relativeSource(filePath) {
  return path.relative(process.cwd(), filePath) || filePath;
}

function dedupeRoutes(input) {
  const seen = new Set();
  const result = [];

  for (const route of input) {
    const key = `${route.fullPath}|${route.access}|${route.element}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(route);
  }

  return result.sort((a, b) => a.fullPath.localeCompare(b.fullPath));
}
