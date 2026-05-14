import * as bcrypt from 'bcrypt';

async function hashPassword() {
  const plain = 'Password123';
  const hash = await bcrypt.hash(plain, 10);
  console.log(hash);
}

hashPassword();
