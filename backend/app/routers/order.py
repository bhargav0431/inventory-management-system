from fastapi import APIRouter
from fastapi import HTTPException

from app.schemas.order import OrderCreate

from app.services.order_service import (
    create_order
)
from app.models.order import (
    get_all_orders,
    get_order_by_id,
    delete_order
)

router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)

@router.post("/")
def create_new_order(
    order: OrderCreate
):

    try:

        result = create_order(order)

        return {
            "message": "Order created",
            **result
        }

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@router.get("/")
def fetch_orders():

    return get_all_orders()

@router.get("/{order_id}")
def fetch_order(order_id: int):

    order = get_order_by_id(order_id)

    if not order:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order


@router.delete("/{order_id}")
def remove_order(order_id: int):

    try:

        affected = delete_order(order_id)

        if affected == 0:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        return {
            "message": "Order deleted"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )