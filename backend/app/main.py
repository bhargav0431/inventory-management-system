from fastapi import FastAPI

from app.routers.product import router as product_router
from app.routers.customer import (
    router as customer_router
)
from app.routers.order import (
    router as order_router
)
from app.routers.dashboard import (
    router as dashboard_router
)
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Inventory Management System",
    version="1.0.0",
    description="Inventory and Order Management API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(product_router)
app.include_router(customer_router)
app.include_router(order_router)
app.include_router(dashboard_router)
    
@app.get("/")
def health_check():
    return {
        "status": "running"
    }