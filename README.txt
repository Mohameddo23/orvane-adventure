ORVANE ADVENTURE — SITE PUBLIC + ESPACE PROPRIÉTAIRE
======================================================

Le projet contient deux interfaces distinctes :

1) index.html : site public
   - Les visiteurs voient les produits réellement publiés par le propriétaire.
   - Ils peuvent envoyer une demande de rendez-vous.
   - Les créneaux déjà demandés/acceptés sont désactivés.
   - Le panier prépare une demande de commande (pas de paiement en ligne).

2) admin.html : espace privé du propriétaire
   - Connexion par email et mot de passe.
   - Voir les demandes de rendez-vous.
   - Accepter, refuser ou supprimer une demande.
   - Ajouter un produit avec photo, catégorie, prix et description.
   - Masquer, republier ou supprimer un produit.
   - Les changements sont partagés avec le site public via Supabase.

INSTALLATION DANS VS CODE
-------------------------
1. Décompressez le ZIP et ouvrez le dossier dans VS Code.
2. Créez un projet gratuit sur https://supabase.com
3. Dans Supabase > SQL Editor, ouvrez/copiez le contenu de supabase-setup.sql et exécutez-le.
4. Dans Supabase > Project Settings > API, copiez le Project URL et la anon/public key.
5. Collez-les dans supabase-config.js à la place des valeurs VOTRE_...
   IMPORTANT : ne jamais coller la service_role key dans le navigateur.
6. Dans Supabase > Authentication > Users, ajoutez l'utilisateur administrateur (email + mot de passe).
   N'activez pas d'inscription publique. Seul le compte créé par vous doit pouvoir se connecter.
7. Ouvrez index.html avec Live Server pour le site public.
8. Ouvrez admin.html avec Live Server pour l'espace propriétaire.

IMPORTANT — SÉCURITÉ À RENFORCER AVANT MISE EN LIGNE
---------------------------------------------------
Le script SQL de départ autorise la gestion des données à tout utilisateur authentifié.
Pour un vrai déploiement, créez un rôle administrateur dédié et des politiques RLS qui vérifient
ce rôle (ne vous contentez pas de cacher admin.html). Gardez l'inscription publique désactivée.
Le lien public du site et le lien admin.html peuvent être publiés séparément ; protégez le compte
administrateur avec un mot de passe unique et l'authentification multifacteur si possible.

La demande de rendez-vous est réellement enregistrée dans Supabase avec le statut "pending".
L'administrateur peut ensuite l'accepter ou la refuser. Un créneau pending/accepted est réservé
pour éviter deux demandes au même horaire. Les visiteurs voient seulement la disponibilité,
pas les noms/téléphones des autres clients.

Le panier est une demande de commande qui ouvre Instagram pour contact. Aucun paiement en ligne,
livraison ou gestion de stock n'est encore intégré.

FICHIERS
--------
index.html              Site public
admin.html               Espace propriétaire séparé
style.css                Style public
admin.css                Style du tableau de bord
public.js                Réservation et boutique publique
admin.js                 Gestion propriétaire
supabase-config.js       Vos clés Supabase publiques (URL + anon key uniquement)
supabase-setup.sql       Tables et règles initiales
assets/orvane-logo.jpeg  Logo transmis
