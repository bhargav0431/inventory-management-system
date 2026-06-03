from fastapi import APIRouter
from fastapi import HTTPException
import mysql.connector

from app.schemas.customer import CustomerCreate

from app.models.customer import (
    create_customer,
    get_all_customers,
    get_customer_by_id,
    delete_customer
)

router = APIRouter(
    prefix="/customers",
    tags=["Customers"]
)

@router.post("/")
def add_customer(customer: CustomerCreate):
    try:
        customer_id = create_customer(customer)

        return {
            "message": "Customer created",
            "customer_id": customer_id
        }
    except mysql.connector.IntegrityError:
        raise HTTPException(
            status_code=400,
            detail="Customer email already exists"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create customer: {str(e)}"
        )

@router.get("/")
def fetch_customers():

    return get_all_customers()


@router.get("/{customer_id}")
def fetch_customer(customer_id: int):

    customer = get_customer_by_id(customer_id)

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer

@router.delete("/{customer_id}")
def remove_customer(customer_id: int):

    affected = delete_customer(customer_id)

    if affected == 0:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return {
        "message": "Customer deleted"
    }