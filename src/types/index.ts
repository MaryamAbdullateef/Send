export enum ProductCategory {
    "Electronics" = "ELECTRONICS",
    "Footwear" = "FOOTWEAR",
    "Bags" = "BAGS",
    "Clothing" = "CLOTHINGS",
    "Sports" = "SPORTS",
}

export interface ApiResponse <T = unknown>{
    success:boolean;
    message:string;
    data?:T
}