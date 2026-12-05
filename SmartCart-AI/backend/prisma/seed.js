const db = require('../src/db');
const bcrypt = require('bcryptjs');
async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Development seed only');
  const password = await bcrypt.hash('DemoOnly!2026', 12);
  await db.$transaction(async tx => {
    const admin = await tx.user.upsert({where:{email:'admin@smartcart.test'},update:{},create:{first_name:'Demo',last_name:'Admin',email:'admin@smartcart.test',password_hash:password,role:'ADMIN'}});
    await tx.admin.upsert({where:{admin_id:admin.user_id},update:{},create:{admin_id:admin.user_id,admin_level:'Manager'}});
    const customer = await tx.user.upsert({where:{email:'customer@smartcart.test'},update:{},create:{first_name:'Demo',last_name:'Customer',email:'customer@smartcart.test',password_hash:password,role:'CUSTOMER'}});
    await tx.customer.upsert({where:{customer_id:customer.user_id},update:{},create:{customer_id:customer.user_id,phone:'0000000000',address:'Demo address'}});
    await tx.cart.upsert({where:{user_id:customer.user_id},update:{},create:{user_id:customer.user_id}});
    for (const [name, products] of [['Electronics',[['Headphones','49.99',20],['Keyboard','29.99',15]]],['Home',[['Desk lamp','19.50',30]]]]) {
      const category = await tx.category.findFirst({where:{name}}) || await tx.category.create({data:{name,description:`Sample ${name} category`}});
      for (const [productName,price,stock_quantity] of products) {
        if (!await tx.product.findFirst({where:{name:productName,category_id:category.category_id}})) await tx.product.create({data:{name:productName,category_id:category.category_id,description:`Demo ${productName}`,price,stock_quantity}});
      }
    }
  });
  console.log('Development seed complete');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>db.$disconnect());
