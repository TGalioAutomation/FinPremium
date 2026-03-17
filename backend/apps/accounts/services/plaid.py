import plaid
from plaid.api import plaid_api
from plaid.model.country_code import CountryCode
from plaid.model.products import Products
from plaid.model.link_token_create_request import LinkTokenCreateRequest
from plaid.model.link_token_create_request_user import LinkTokenCreateRequestUser
from plaid.model.item_public_token_exchange_request import ItemPublicTokenExchangeRequest
from plaid.model.accounts_get_request import AccountsGetRequest
from django.conf import settings

def get_plaid_client():
    configuration = plaid.Configuration(
        host=plaid.Environment.Sandbox if getattr(settings, 'PLAID_ENV', 'sandbox') == 'sandbox' else plaid.Environment.Production,
        api_key={
            'clientId': getattr(settings, 'PLAID_CLIENT_ID', 'test_id'),
            'secret': getattr(settings, 'PLAID_SECRET', 'test_secret'),
            'plaidVersion': '2020-09-14'
        }
    )
    api_client = plaid.ApiClient(configuration)
    return plaid_api.PlaidApi(api_client)


def create_link_token(user_id):
    client = get_plaid_client()
    request = LinkTokenCreateRequest(
        products=[Products("transactions")],
        client_name="FinPremium",
        country_codes=[CountryCode("US")],
        language="en",
        user=LinkTokenCreateRequestUser(client_user_id=str(user_id)),
    )
    response = client.link_token_create(request)
    return response['link_token']


def exchange_public_token(public_token):
    client = get_plaid_client()
    request = ItemPublicTokenExchangeRequest(public_token=public_token)
    response = client.item_public_token_exchange(request)
    return {
        'access_token': response['access_token'],
        'item_id': response['item_id']
    }


def get_accounts(access_token):
    client = get_plaid_client()
    request = AccountsGetRequest(access_token=access_token)
    response = client.accounts_get(request)
    return response['accounts']
