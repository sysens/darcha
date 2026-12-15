#!/bin/sh
# backup konteyneri ichida ishlaydi. Yarim yozilgan nusxa hech qachon tayyor nusxa nomini olmaydi.
set -eu
umask 077 # nusxada shaxsiy ma'lumotlar va hujjatlar bor
stamp=$(date -u +%Y%m%d-%H%M)
trap 'rm -f /backups/.tmp-$stamp.*' EXIT # xato bo'lsa chala fayl diskni to'ldirib qolmasin
pg_dump -Fc -f "/backups/.tmp-$stamp.dump"
mv "/backups/.tmp-$stamp.dump" "/backups/darcha-$stamp.dump"
tar -C /uploads -czf "/backups/.tmp-$stamp.tgz" .
mv "/backups/.tmp-$stamp.tgz" "/backups/darcha-uploads-$stamp.tgz"
# Faqat yangi nusxa muvaffaqiyatli olingandan keyin eskilari tozalanadi.
find /backups -maxdepth 1 -type f -name 'darcha-*' -mtime "+${KEEP_DAYS:-14}" -delete
echo "nusxa tayyor: darcha-$stamp"
