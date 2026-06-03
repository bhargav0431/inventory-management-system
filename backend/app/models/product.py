from app.database import get_connection

def create_product(product):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
    INSERT INTO products
    (name, sku, price, stock_quantity)
    VALUES (%s, %s, %s, %s)
    """

    cursor.execute(
        query,
        (
            product.name,
            product.sku,
            product.price,
            product.stock_quantity
        )
    )

    conn.commit()

    product_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return product_id

def get_all_products():
    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM products"
    )

    products = cursor.fetchall()

    cursor.close()
    conn.close()

    return products

def get_product_by_id(product_id):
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

def delete_product(product_id):
    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute(
        "DELETE FROM products WHERE id=%s",
        (product_id,)
    )

    conn.commit()

    affected = cursor.rowcount

    cursor.close()
    conn.close()

    return affected

def update_product(product_id, product):
    conn = get_connection()

    cursor = conn.cursor()

    query = """
    UPDATE products
    SET
        name=%s,
        sku=%s,
        price=%s,
        stock_quantity=%s
    WHERE id=%s
    """

    cursor.execute(
        query,
        (
            product.name,
            product.sku,
            product.price,
            product.stock_quantity,
            product_id
        )
    )

    conn.commit()

    affected = cursor.rowcount

    cursor.close()
    conn.close()

    return affected