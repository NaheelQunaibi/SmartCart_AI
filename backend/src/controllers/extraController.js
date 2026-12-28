const db=require('../config/db');
exports.review=async(req,res)=>{const {rows}=await db.query('INSERT INTO reviews(user_id,product_id,rating,comment) SELECT $1,product_id,$3,$4 FROM products WHERE product_id=$2 AND is_active=TRUE RETURNING *',[req.user.user_id,Number(req.params.id),Number(req.body.rating),req.body.comment||null]);if(!rows[0])return res.status(404).json({success:false,message:'Product not found.'});res.status(201).json({success:true,data:rows[0]});};
exports.recommendations=async(req,res)=>{const {rows}=await db.query(`SELECT p.*,c.name AS category_name FROM products p LEFT JOIN categories c ON c.category_id=p.category_id WHERE p.is_active=TRUE ORDER BY p.stock_quantity DESC,p.product_id DESC LIMIT 8`);res.json({success:true,data:rows,source:'available-products fallback'});};
exports.chat = async (req, res) => {
  const question = String(req.body.message || '').trim();

  const reply = (answer, matchedProducts = []) =>
    res.json({ success: true, data: { answer, matchedProducts } });

  if (/^(hi|hello|hey|مرحبا|هلا)[!?.]*$/i.test(question)) {
    return reply('Hello! How can I help you find a product today?');
  }

  const search = question
    .replace(/^(do you have|how much is|what is the price of|show me)\s+/i, '')
    .replace(/[?!.,]+$/, '')
    .trim();

  const { rows } = await db.query(
    'SELECT name, price, stock_quantity FROM products WHERE is_active = TRUE AND (name ILIKE $1 OR description ILIKE $1) LIMIT 5',
    [`%${search}%`]
  );

  const answer = rows.length
    ? rows.map(p =>
        `${p.name} - ₪${Number(p.price).toFixed(2)} | In stock: ${p.stock_quantity}`
      ).join('; ')
    : 'No matching products found. Please try another product name.';

  return reply(answer, rows);
};
