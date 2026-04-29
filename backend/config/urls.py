from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

urlpatterns = [
    path('admin/', admin.site.urls),

    # API v1
    path('api/v1/auth/', include('apps.users.urls.auth')),
    path('api/v1/users/', include('apps.users.urls.users')),
    path('api/v1/accounts/', include('apps.accounts.urls')),
    path('api/v1/transactions/', include('apps.transactions.urls')),
    path('api/v1/budgets/', include('apps.budgets.urls')),
    path('api/v1/recurring/', include('apps.recurring.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
    path('api/v1/insights/', include('apps.insights.urls')),
    path('api/v1/exports/', include('apps.exports.urls')),
    path('api/v1/family-events/', include('apps.family_events.urls')),

    # OpenAPI docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]

if settings.DEBUG:
    import debug_toolbar
    urlpatterns += [path('__debug__/', include(debug_toolbar.urls))]
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
