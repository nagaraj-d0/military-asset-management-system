from transactions.models import StockTransaction


def get_stock_balance(asset, base):
    transactions = StockTransaction.objects.filter(
        asset=asset
    ).filter(
        source_base=base
    ) | StockTransaction.objects.filter(
        asset=asset,
        destination_base=base
    )

    balance = 0

    for transaction in transactions:
        quantity = transaction.quantity
        transaction_type = transaction.transaction_type

        if transaction_type in ['opening', 'purchase', 'return']:
            if transaction.destination_base_id == base.id:
                balance += quantity

        elif transaction_type == 'transfer':
            if transaction.source_base_id == base.id:
                balance -= quantity

            if transaction.destination_base_id == base.id:
                balance += quantity

        elif transaction_type in ['issue', 'expenditure']:
            if transaction.source_base_id == base.id:
                balance -= quantity

    return balance