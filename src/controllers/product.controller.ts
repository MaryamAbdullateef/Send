import type { Request, Response, NextFunction } from "express";
import { redisClient } from "../config/redis.js";
// import type {  ProductQueryParams, SortOrder, FilterQuery } from "../types/index.js";
import { ProductCategory,  } from "../types/index.js";

import { prisma } from "../Library/Prisma.js";
 import { ApiError } from "../middleware/error.middleware.js";
import { sendResponse } from "../Utils/response.utils.js";
import { RedisClient } from "redis";

const CACHE_TTL = 3600;

class ProductController {


  private async clearProductCache(): Promise<void>{
    try{
      //Node-redis uses.keys and del()
      const keys = await redisClient.keys("products:");
      if (keys.length >0){
        await redisClient.DEL(keys);
      }
    }catch(err){
      console.error("Redis cache invalidation failed:")
    }
  }

  // ==========================================
// CREATE: Create New Product (Secure & Explicit)
// ==========================================
create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, description, price, category, image, stock } = req.body;

    const computedStock = Number(stock) || 0;

    const newProduct = await prisma.product.create({
      data: {
        name,
        description,
        price: Number(price),
        category,
        image,
        stock: computedStock,
        inStock: computedStock > 0,
      },
    });
    await this.clearProductCache();

    sendResponse(res, 201, true, "Product created successfully", newProduct);
  } catch (err) {
    next(err);
  }
};

// ==========================================
// UPDATE: Modify Product Fields (Secure & Explicit)
// ==========================================
update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    if (!id) throw new ApiError ("Product ID is required", 400)
      
    const { name, description, price, category, image, stock } = req.body;

    const updateData: any = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = Number(price);
    if (category !== undefined) updateData.category = category;
    if (image !== undefined) updateData.image = image;

    if (stock !== undefined) {
      const s = Number(stock);
      updateData.stock = s;
      updateData.inStock = s > 0;
    }

    const updatedProduct = await prisma.product.update({
      where: { id :String(id)},
      data: updateData,
    });
  await  this.clearProductCache()
    sendResponse(res, 200, true, "Product updated successfully", updatedProduct);
  } catch (err) {
    next(err);
  }
};




getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
      const search = req.query.search as string | undefined;
      const category = req.query.category as string | undefined;

      const cacheKey = `products:all:seach=${search || ""}:cat=${category || ""}`;

      const cachedProducts = await redisClient.get(cacheKey);
        if (cachedProducts) {
          sendResponse(res, 200, true, "products fetched successfully (cached)", JSON.parse(cachedProducts));
          return;
        }


      // MonogoDB clean filter mapping object
      const filterCondition: any = {}

      if (search) {
        filterCondition.name = {
          contains: search,
          mode: "insensitive",
        };
      }

      if (category && category !== "ALL") {
        filterCondition.category = category;
      }

      const products = await prisma.product.findMany({
        where: filterCondition,
      });

      const responseData = {
        count: products.length,
        data: products,
      }

      // node-redis syntax uses options object for EX (expire)
      await redisClient.set(cacheKey, JSON.stringify(responseData), {
        EX: CACHE_TTL,
      });

      sendResponse(res, 200, true, "Products fetched successfully", responseData);
    } catch (err) {
      next(err);
    }
  }
  
getOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    if (!id) throw new ApiError ("Product ID  is required " , 404) ;

    const cacheKey = `products:single:${id}`;

    const cachedProduct = await redisClient.get (cacheKey);
    if (cachedProduct){
      sendResponse(res , 200 , true , "Product found (cached)" , JSON.parse (cachedProduct));
      return;
    }


    const product = await prisma.product.findUnique({
      where: { id : String(id)},
    });

    if (!product) throw new ApiError("Product not found", 404);

     await redisClient.set(cacheKey, JSON.stringify(product),{
      EX:CACHE_TTL,
     }),

    sendResponse(res, 200, true, "Product found", product);
  } catch (err) {
    next(err);
  }
};



}

export default new ProductController();
