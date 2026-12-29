const db = require('../config/db');
class ProductRepository {
  async list({ search, categoryId, limit=20, offset=0, includeInactive=false }={}) {
    const values=[]; const where=[];
    if (!includeInactive) where.push('p.is_active = TRUE');
    if (search) { values.push(`%${search}%`); where.push(`(p.name ILIKE $${values.length} OR p.description ILIKE $${values.length})`); }
    if (categoryId) { values.push(categoryId); where.push(`p.category_id = $${values.length}`); }
    values.push(limit, offset);
    const sql=`SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.category_id=p.category_id ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY p.product_id DESC LIMIT $${values.length-1} OFFSET $${values.length}`;
    const {rows}=await db.query(sql,values); return rows;
  }
    async findById(id) {
    const { rows } = await db.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.category_id = p.category_id
       WHERE p.product_id = $1`,
      [id]
    );

    const product = rows[0] || null;
    if (!product) return null;

    const reviewsResult = await db.query(
      `SELECT
         r.review_id,
         r.rating,
         r.comment,
         r.create_date,
         u.first_name,
         u.last_name
       FROM reviews r
       LEFT JOIN users u ON u.user_id = r.user_id
       WHERE r.product_id = $1
       ORDER BY r.create_date DESC`,
      [id]
    );

    product.reviews = reviewsResult.rows;
    return product;
  }
async create(data) { const {rows}=await db.query(`INSERT INTO products(category_id,name,description,price,stock_quantity,image_url,is_active) VALUES($1,$2,$3,$4,$5,$6,COALESCE($7,TRUE)) RETURNING *`,[data.categoryId||null,data.name,data.description||null,data.price,data.stockQuantity,data.imageUrl||null,data.isActive]); return rows[0]; }
  async update(id,data) {
    const fields={categoryId:'category_id',name:'name',description:'description',price:'price',stockQuantity:'stock_quantity',imageUrl:'image_url',isActive:'is_active'};
    const sets=[],values=[];
    for (const [key,column] of Object.entries(fields)) if (data[key]!==undefined) { values.push(data[key]); sets.push(`${column}=$${values.length}`); }
    if (!sets.length) return this.findById(id);
    values.push(id); const {rows}=await db.query(`UPDATE products SET ${sets.join(',')} WHERE product_id=$${values.length} RETURNING *`,values); return rows[0]||null;
  }
  async delete(id) { const {rows}=await db.query('DELETE FROM products WHERE product_id=$1 RETURNING product_id',[id]); return rows[0]||null; }
}
module.exports = new ProductRepository();
