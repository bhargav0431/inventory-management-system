from fastapi import APIRouter
from app.database import get_connection

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("/")
def get_dashboard():

    conn = get_connection()

    cursor = conn.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT COUNT(*) AS count FROM products"
        )

        total_products = cursor.fetchone()["count"]

        cursor.execute(
            "SELECT COUNT(*) AS count FROM customers"
        )

        total_customers = cursor.fetchone()["count"]

        cursor.execute(
            "SELECT COUNT(*) AS count FROM orders"
        )

        total_orders = cursor.fetchone()["count"]

        cursor.execute("""
            SELECT
                id,
                name,
                stock_quantity
            FROM products
            WHERE stock_quantity < 5
        """)

        low_stock_products = cursor.fetchall()

        return {
            "total_products": total_products,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "low_stock_products": low_stock_products
        }

    finally:

        cursor.close()
        conn.close()