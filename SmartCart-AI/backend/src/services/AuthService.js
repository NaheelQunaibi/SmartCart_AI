const bcrypt=require('bcryptjs');const jwt=require('jsonwebtoken');const users=require('../repositories/UserRepository');
class AuthService{
 async register(data){const existing=await users.findByEmail(data.email);if(existing)throw Object.assign(new Error('Email is already registered.'),{statusCode:409});const rounds=Number(process.env.BCRYPT_ROUNDS||12);const passwordHash=await bcrypt.hash(data.password,rounds);return users.createCustomer({...data,passwordHash});}
 async login(email,password){const user=await users.findByEmail(email);if(!user||!(await bcrypt.compare(password,user.password_hash)))throw Object.assign(new Error('Invalid email or password.'),{statusCode:401});const token=jwt.sign({sub:user.user_id,role:user.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});const {password_hash,...safe}=user;return {user:safe,token,tokenType:'Bearer'};}
}
module.exports=new AuthService();
