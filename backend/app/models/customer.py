from app.database import get_connection

def create_customer(customer):
    conn = get_connection()

    cursor = conn.cursor()

    query = """
    INSERT INTO customers
    (full_name, email, phone)
    VALUES (%s, %s, %s)
    """

    cursor.execute(
        query,
        (
            customer.full_name,
            customer.email,
            customer.phone
        )
    )

    conn.commit()

    customer_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return customer_id

def get_all_customers():
    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM customers"
    )

    customers = cursor.fetchall()

    cursor.close()
    conn.close()

    return customers

def get_customer_by_id(customer_id):
    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        """
        SELECT *
        FROM customers
        WHERE id=%s
        """,
        (customer_id,)
    )

    customer = cursor.fetchone()

    cursor.close()
    conn.close()

    return customer


def delete_customer(customer_id):
    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(
        """
        DELETE FROM customers
        WHERE id=%s
        """,
        (customer_id,)
    )

    conn.commit()

    affected = cursor.rowcount

    cursor.close()
    conn.close()

    return affected