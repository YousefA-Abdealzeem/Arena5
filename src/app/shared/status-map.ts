export const STATUS_MAP: Record<string, [string, string]> = {
  pending: ['قيد المراجعة', 'warning'], confirmed: ['مؤكد', 'success'], cancelled: ['ملغي', 'secondary'],
  completed: ['تم اللعب', 'primary'], noshow: ['لم يحضر', 'danger'], approved: ['معتمد', 'success'],
  rejected: ['مرفوض', 'danger'], suspended: ['موقوف', 'secondary'], open: ['مفتوحة', 'success'],
  full: ['مكتملة', 'secondary'], registration: ['التسجيل مفتوح', 'success'], ongoing: ['جارية', 'primary'],
  finished: ['انتهت', 'secondary'], resolved: ['تم الحل', 'success'], active: ['نشط', 'success'],
  blocked: ['محظور', 'danger'], paid: ['تم التحويل', 'success'], missing: ['غير مرفوع', 'secondary'],
  under_review: ['بانتظار مراجعة الدفع', 'warning'], verified: ['تم الدفع', 'success'], refunded: ['تم رد المبلغ', 'info'],
  online: ['أونلاين', 'info'], phone: ['تليفوني', 'dark'],
};
