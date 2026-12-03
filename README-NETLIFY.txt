ORVANE ADVENTURE — NETLIFY + DECAP CMS, SANS BASE DE DONNÉES SQL
===================================================================

1) Site public : /
   Les visiteurs voient les sorties et produits publiés.
   Ils envoient une demande de réservation avec le formulaire Netlify Forms.

2) Espace propriétaire : /admin/
   Le propriétaire modifie les sorties, dates, lieux, prix, places restantes,
   descriptions, photos et produits. Les changements sont enregistrés dans GitHub,
   puis Netlify republie automatiquement le site.

3) Demandes de réservation
   Les demandes sont enregistrées dans Netlify > Forms et peuvent déclencher
   une notification email. Le propriétaire contacte le client pour confirmer.
   Il met ensuite à jour manuellement le nombre de places restantes dans /admin/.
   Sans base de données ou service de réservation, l'acceptation/refus et le
   décompte des places ne peuvent pas être synchronisés automatiquement sur le site.

MISE EN PLACE
-------------
A. Dépôt GitHub
   - Créez un dépôt GitHub pour le site.
   - Téléversez tous les fichiers du dossier à la racine.
   - Le propriétaire doit avoir un compte GitHub avec accès d'écriture au dépôt.

B. Netlify
   - Importez le dépôt depuis Netlify (Add new site > Import an existing project).
   - Publish directory : .   (pas de build command).
   - Après le premier déploiement, ouvrez Forms et activez form detection.
   - Dans Forms > Notifications, ajoutez l'email du propriétaire pour recevoir les demandes.

C. Paramétrer l'espace propriétaire
   - Ouvrez admin/config.yml.
   - Remplacez VOTRE-NOM-UTILISATEUR/VOTRE-REPO-ORVANE par le propriétaire et nom du dépôt GitHub.
   - Remplacez VOTRE-SITE.netlify.app par le vrai domaine Netlify dans site_url et display_url.
   - Configurez GitHub OAuth pour Decap CMS avec Netlify comme موفر OAuth حسب دليل Decap الرسمي.
   - Redéployez le site.
   - افتح https://VOTRE-SITE.netlify.app/admin/

D. حماية لوحة الإدارة
   - لا تضع أي كلمة مرور أو OAuth secret داخل ملفات HTML/JS.
   - لا تعطِ صلاحية الكتابة في مستودع GitHub إلا لصاحب الموقع والأشخاص الموثوقين.
   - فعّل المصادقة الثنائية لحساب GitHub.

إضافة خرجة:
   افتح /admin/ > Sorties / Rendez-vous > Gestion des sorties > New.
   أدخل العنوان والتاريخ والمكان والسعر وعدد الأماكن والصورة ثم Publish.

إضافة منتج:
   افتح /admin/ > Boutique > Gestion des produits > New.
   أدخل الاسم والفئة والسعر والوصف والصورة ثم Publish.

ملاحظات:
- الموقع لا يستخدم Supabase ولا قاعدة بيانات SQL.
- Netlify Forms خدمة مدمجة من Netlify لتخزين نماذج الحجز.
- Netlify Forms لا يدير حالات "مقبول/مرفوض" تلقائياً. التأكيد يكون بتواصل المالك مع الزبون.
- أماكن الخرجات يحدّثها المالك يدوياً من لوحة الإدارة.
- السلة في هذه النسخة توجه العميل للتواصل مع الحساب على Instagram، ولا يوجد دفع إلكتروني.
