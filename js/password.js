// =====================================================================
//  รหัสผ่าน: เปลี่ยนรหัสของตัวเอง · ลืมรหัสผ่าน (ส่งลิงก์ทางอีเมล)
//  บัญชีชุดเดียวกับ WL Admin และแอปในเครือ เปลี่ยนที่นี่ใช้ได้ทุกแอป
//  (ผู้ดูแลตั้งรหัสใหม่ให้ครูได้ที่ WL Admin › ตั้งค่าระบบ › ผู้ใช้)
// =====================================================================
import { esc, modal, toast } from './util.js';

const fields = `<label>รหัสผ่านใหม่<input type="password" name="pw" minlength="6" maxlength="72" autocomplete="new-password" required></label>
  <label>ยืนยันรหัสผ่านใหม่<input type="password" name="pw2" minlength="6" maxlength="72" autocomplete="new-password" required></label>`;

async function askNew(title, note, save, { cancelText } = {}) {
  for (;;) {
    const r = await modal(title, `<p class="small muted" style="margin:0">${note}</p>${fields}`,
      { okText: 'บันทึกรหัสผ่าน', ...(cancelText !== undefined ? { cancelText } : {}) });
    if (!r) return false;
    if (r.pw !== r.pw2) { toast('รหัสผ่านทั้ง 2 ช่องไม่ตรงกัน', 'err'); continue; }
    try { await save(r.pw); return true; } catch (err) { toast(err.message, 'err'); }
  }
}

export async function changeOwnPassword(db) {
  if (await askNew('เปลี่ยนรหัสผ่าน', 'ใช้กับแอปในเครือ WL ทุกตัว (บัญชีเดียวกับ WL Admin)', (pw) => db.auth.updatePassword(pw))) toast('เปลี่ยนรหัสผ่านแล้ว');
}

export async function finishRecovery(db) {
  if (await askNew('ตั้งรหัสผ่านใหม่', 'คุณเปิดจากลิงก์ "ลืมรหัสผ่าน" กรุณาตั้งรหัสผ่านใหม่', (pw) => db.auth.updatePassword(pw), { cancelText: '' })) toast('ตั้งรหัสผ่านใหม่แล้ว');
}

export async function forgotPassword(db, email = '') {
  const r = await modal('ลืมรหัสผ่าน', `<p class="small muted" style="margin:0">กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ (ถ้าไม่ได้รับอีเมล ให้ดูในจดหมายขยะ หรือขอให้ผู้ดูแลระบบตั้งรหัสให้ที่ WL Admin)</p>
    <label>อีเมล<input type="email" name="email" autocomplete="username" required value="${esc(email)}"></label>`, { okText: 'ส่งลิงก์' });
  if (!r) return;
  try { await db.auth.resetPassword(r.email.trim()); toast('ส่งลิงก์ตั้งรหัสผ่านใหม่แล้ว กรุณาเปิดอีเมล'); }
  catch (err) { toast(err.message, 'err'); }
}
