#!/bin/sh
# Makes a fresh Laravel app beside the repository and adds the demo to it.
# Needs php, composer and pnpm. Give a folder to put it somewhere else.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
app=${1:-"$here/../../nepali-ui-laravel-demo"}

(cd "$here/.." && pnpm install --frozen-lockfile)
(cd "$here" && npm ci && npm run build)
[ -d "$app" ] || composer create-project laravel/laravel "$app"
cp "$here/demo/web.php" "$app/routes/web.php"
cp "$here/demo/form.blade.php" "$here/demo/fields.blade.php" "$app/resources/views/"
rm -rf "$app/public/nui" "$app/public/nui.js" && cp -r "$here/../build/elements" "$app/public/nui"
echo "Run: cd $app && php artisan serve    then open /  and  /?bootstrap"
