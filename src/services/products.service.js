import { supabase } from '../db/supabase.js'

async function findProduct(userId, name) {
    const {data} = await supabase.from("products").select("*").eq("user_id", userId).eq("name", name).single();
    return data
}

async function createProduct(userId, name, stock_quantity = 0, unit_price = null) {
    const {data} = await supabase.from("products").insert({user_id: userId, name, stock_quantity, unit_price}).select().single();
    return data
}

async function findOrCreateProduct(userId, name, unitPrice = null) {
    let product = await findProduct(userId, name);
    if (product) {
        // Mettre à jour le prix si fourni et différent
        if (unitPrice && product.unit_price !== unitPrice) {
            const {data} = await supabase
                .from("products")
                .update({unit_price: unitPrice})
                .eq("id", product.id)
                .select()
                .single();
            return { product: data, isNew: false };
        }
        return { product, isNew: false };
    }
    const newProduct = await createProduct(userId, name, 0, unitPrice);
    return { product: newProduct, isNew: true };
}

async function decreaseStock(productId, qty) {
    const {data: product} = await supabase.from("products").eq("id", productId).select().single();
    if (product.stock_quantity < qty) {
        throw new Error("Stock insuffisant");
    }
    const {data} = await supabase.from("products").update({stock_quantity: product.stock_quantity - qty}).eq("id", productId).select().single();
    return data
}

async function increaseStock(productId, qty) {
    const {data: product} = await supabase.from('products').eq("id", productId).select().single()
    const {data} = await supabase.from('products').update({stock_quantity: product.stock_quantity + qty}).eq('id', productId).select().single()
}

export {findProduct, createProduct, findOrCreateProduct, decreaseStock, increaseStock}