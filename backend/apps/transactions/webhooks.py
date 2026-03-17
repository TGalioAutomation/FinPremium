import json
import logging
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from apps.accounts.models import BankConnection
from .tasks import sync_plaid_transactions

logger = logging.getLogger(__name__)

class PlaidWebhookView(APIView):
    """POST /api/v1/transactions/webhooks/plaid/"""
    
    # Webhooks come from external source, disable auth check
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        webhook_type = request.data.get('webhook_type')
        webhook_code = request.data.get('webhook_code')
        item_id = request.data.get('item_id')
        
        if not item_id:
            logger.warning("Received Plaid Webhook with no item_id")
            return Response({'error': 'item_id missing'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            connection = BankConnection.objects.get(provider_item_id=item_id)
            
            if webhook_type == 'TRANSACTIONS':
                if webhook_code in ['INITIAL_UPDATE', 'HISTORICAL_UPDATE', 'DEFAULT_UPDATE', 'SYNC_UPDATES_AVAILABLE']:
                    # New transactions available. Sync them!
                    logger.info(f"Triggering Plaid Sync for item_id: {item_id}")
                    sync_plaid_transactions.delay(connection.id, days=7)
                    
                elif webhook_code == 'TRANSACTIONS_REMOVED':
                    pass # In a real system, you'd find and remove them locally
                    
            elif webhook_type == 'ITEM':
                if webhook_code == 'ERROR':
                    logger.error(f"Plaid Item {item_id} Error: {request.data.get('error')}")
                    connection.status = 'error'
                    connection.save(update_fields=['status'])
                    
            return Response({"status": "received"}, status=status.HTTP_200_OK)
            
        except BankConnection.DoesNotExist:
            logger.warning(f"Received webhook for unknown item_id: {item_id}")
            return Response({'error': 'Unknown item_id'}, status=status.HTTP_404_NOT_FOUND)
