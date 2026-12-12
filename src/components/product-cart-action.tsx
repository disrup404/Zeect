"use client";
import {useEffect,useState} from "react";
import {addCartItem,readCart,writeCart,type CartItem} from "@/lib/cart";
type Product=Omit<CartItem,"quantity">;
export default function ProductCartAction({product,available,detail=false}:{product:Product;available:boolean;detail?:boolean}){
 const [quantity,setQuantity]=useState(0);
 useEffect(()=>{const sync=()=>setQuantity(readCart().find(item=>item.productId===product.productId)?.quantity||0);sync();window.addEventListener("zeecity-cart-updated",sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener("zeecity-cart-updated",sync);window.removeEventListener("storage",sync);};},[product.productId]);
 const change=(next:number)=>{const cart=readCart();const existing=cart.find(item=>item.productId===product.productId);let updated:CartItem[];if(next<=0)updated=cart.filter(item=>item.productId!==product.productId);else if(existing)updated=cart.map(item=>item.productId===product.productId?{...item,quantity:Math.min(20,next)}:item);else{addCartItem(product,Math.min(20,next));return;}writeCart(updated);};
 if(quantity>0)return <div className={`zeecity-quantity-control${detail?" zeecity-quantity-detail":""}`} aria-label={`Quantity of ${product.name} in bag`}><button type="button" aria-label="Decrease quantity" onClick={()=>change(quantity-1)}>−</button><span aria-live="polite">{quantity}</span><button type="button" aria-label="Increase quantity" disabled={!available||quantity>=20} onClick={()=>change(quantity+1)}>+</button></div>;
 return <button type="button" disabled={!available} onClick={()=>addCartItem(product)} className="zeecity-add-button">{available?"Add to bag":"Unavailable"}</button>;
}