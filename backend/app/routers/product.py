from fastapi import APIRouter
from fastapi import HTTPException
import mysql.connector

from app.schemas.product import (
    ProductCreate,
    ProductUpdate
)

from app.models.product import (
    create_product,
    get_all_products,
    get_product_by_id,
    update_product,
    delete_product
)

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

@router.post("/")
def add_product(product: ProductCreate):
    try:
        product_id = create_product(product)

        return {
            "message": "Product created",
            "product_id": product_id
        }
    except mysql.connector.IntegrityError:
        raise HTTPException(
            status_code=400,
            detail="Product SKU already exists"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create product: {str(e)}"
        )

@router.get("/")
def fetch_products():

    return get_all_products()

@router.get("/{product_id}")
def fetch_product(product_id: int):

    product = get_product_by_id(product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product

@router.put("/{product_id}")
def edit_product(
    product_id: int,
    product: ProductUpdate
):
    try:
        affected = update_product(
            product_id,
            product
        )

        if affected == 0:
            raise HTTPException(
                status_code=404,
                detail="Product not found"
            )

        return {
            "message": "Product updated"
        }
    except mysql.connector.IntegrityError:
        raise HTTPException(
            status_code=400,
            detail="Product SKU already exists"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update product: {str(e)}"
        )

@router.delete("/{product_id}")
def remove_product(product_id: int):

    affected = delete_product(product_id)

    if affected == 0:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return {
        "message": "Product deleted"
    }