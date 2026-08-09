#!/bin/sh
set -eu

backup_dir="$(mktemp -d)"
restore_db="trolley_restore_$$"
database_container="supabase_db_Trolley_Game"

cleanup() {
  docker exec "$database_container" dropdb --if-exists --username=postgres "$restore_db" >/dev/null 2>&1 || true
  rm -rf "$backup_dir"
}
trap cleanup EXIT INT TERM

docker exec "$database_container" pg_dump --format=custom --no-owner --no-privileges --exclude-schema=vault --exclude-extension=supabase_vault --username=postgres postgres > "$backup_dir/trolley.dump"
encryption_key="$(openssl rand -hex 32)"
openssl enc -aes-256-cbc -salt -pbkdf2 -pass "pass:$encryption_key" -in "$backup_dir/trolley.dump" -out "$backup_dir/trolley.dump.enc"
openssl enc -d -aes-256-cbc -pbkdf2 -pass "pass:$encryption_key" -in "$backup_dir/trolley.dump.enc" -out "$backup_dir/restored.dump"
cmp "$backup_dir/trolley.dump" "$backup_dir/restored.dump"

docker exec "$database_container" createdb --username=postgres "$restore_db"
docker exec -i "$database_container" pg_restore --no-owner --no-privileges --username=postgres --dbname="$restore_db" < "$backup_dir/restored.dump"
sets="$(docker exec "$database_container" psql --username=postgres --dbname="$restore_db" --tuples-only --no-align --command='select count(*) from public.question_sets')"
dilemmas="$(docker exec "$database_container" psql --username=postgres --dbname="$restore_db" --tuples-only --no-align --command='select count(*) from public.dilemmas')"
if [ "$sets" -ne 2 ] || [ "$dilemmas" -ne 20 ]; then
  echo "Restored database did not contain the expected versioned content." >&2
  exit 1
fi
echo "Encrypted local backup decrypted and restored into an isolated database: 2 sets, 20 dilemmas."
