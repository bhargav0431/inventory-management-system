from app.database import get_connection

def get_customer(customer_id):
    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM customers WHERE id=%s",
        (customer_id,)
    )

    customer = cursor.fetchone()

    cursor.close()
    conn.close()

    return customer

def get_product(product_id):
    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM products WHERE id=%s",
        (product_id,)
    )

    product = cursor.fetchone()

    cursor.close()
    conn.close()

    return product

def get_all_orders():

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT
            o.id,
            o.total_amount,
            o.created_at,
            c.full_name AS customer_name
        FROM orders o
        JOIN customers c
            ON o.customer_id = c.id
        ORDER BY o.id DESC
    """)

    orders = cursor.fetchall()

    cursor.close()
    conn.close()

    return orders

def get_order_by_id(order_id):

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT
            o.id,
            o.total_amount,
            o.created_at,
            c.full_name AS customer_name,
            c.email
        FROM orders o
        JOIN customers c
            ON o.customer_id = c.id
        WHERE o.id = %s
    """, (order_id,))

    order = cursor.fetchone()

    if not order:
        cursor.close()
        conn.close()
        return None

    cursor.execute("""
        SELECT
            oi.product_id,
            p.name,
            oi.quantity,
            oi.price
        FROM order_items oi
        JOIN products p
            ON oi.product_id = p.id
        WHERE oi.order_id = %s
    """, (order_id,))

    items = cursor.fetchall()

    order["items"] = items

    cursor.close()
    conn.close()

    return order

def delete_order(order_id):

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    try:

        cursor.execute("""
            SELECT
                product_id,
                quantity
            FROM order_items
            WHERE order_id = %s
        """, (order_id,))

        items = cursor.fetchall()

        if not items:
            return 0

        for item in items:

            cursor.execute("""
                UPDATE products
                SET stock_quantity =
                    stock_quantity + %s
                WHERE id = %s
            """, (
                item["quantity"],
                item["product_id"]
            ))

        cursor.execute("""
            DELETE FROM order_items
            WHERE order_id = %s
        """, (order_id,))

        cursor.execute("""
            DELETE FROM orders
            WHERE id = %s
        """, (order_id,))

        conn.commit()

        return 1

    except Exception:

        conn.rollback()
        raise

    finally:

        cursor.close()
        conn.close()