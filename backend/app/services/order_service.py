from app.database import get_connection
from app.models.order import get_customer, get_product

def create_order(order_data):
    customer = get_customer(order_data.customer_id)

    if not customer:
        raise Exception("Customer not found")

    total_amount = 0

    for item in order_data.items:
        product = get_product(item.product_id)

        if not product:
            raise Exception(f"Product {item.product_id} not found")

        if product["stock_quantity"] < item.quantity:
            raise Exception(f"Insufficient stock for {product['name']}")

        total_amount += float(product["price"]) * item.quantity

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("INSERT INTO orders (customer_id, total_amount) VALUES (%s, %s)", (order_data.customer_id, total_amount))

        order_id = cursor.lastrowid

        for item in order_data.items:
            product = get_product(item.product_id)
            cursor.execute("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)", (order_id, item.product_id, item.quantity, product["price"]))
            cursor.execute("UPDATE products SET stock_quantity = stock_quantity - %s WHERE id = %s", (item.quantity, item.product_id))

        conn.commit()
        return {"order_id": order_id, "total_amount": total_amount}

    except Exception as e:
        conn.rollback()
        raise e

    finally:
        cursor.close()
        conn.close()