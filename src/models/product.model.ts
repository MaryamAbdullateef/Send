import  mongoose, {Schema , Document , Model} from 'mongoose'

import {ProductCategory} from '../types/index.js'

export interface IProductDocument extends Document{
    name : string;
    description: string;
    price : number;
    category : ProductCategory;
    image: string;
    rating:number;
    inStock: boolean;
    stock:number;
    createdAt:Date;
    updatedAt: Date;

}

const productSchema = new Schema<IProductDocument>(
    {
        name: {type:String , required:true , trim:true},
        description :{ type:String , required:true , trim:true},
       price :{ type:Number, required:true , trim:true},
       category :{ type:String , required:true , trim:true},
       image :{ type:String , required:true , trim:true},
        rating :{ type:Number ,default:0, min:0, max:5 },
        inStock :{ type:Boolean, default:true , trim:true},
        stock :{ type:Number,default:0 , min :0, max:5, trim:true},
    },
    {timestamps:true}
)
productSchema.index ({name:'text', description:'text'});
productSchema.index ({category :1});
productSchema.index ({price:1});

const ProductModel: Model<IProductDocument> = mongoose.model<IProductDocument>('product', productSchema);
export default ProductModel;