# Deployment guide

The site publishes itself whenever you push to the `main` branch.

## Check a deployment
1. Open the repository on github.com and select the **Actions** tab.
2. Open the newest run named **Deploy to GitHub Pages**.
3. A green tick means the site is live. A red cross means it failed: open the run and read the red line.

## Update the site later
1. In GitHub Desktop, choose **Repository > Open in File Explorer**.
2. Change the file (text lives in `public/index.html`, colours in `public/styles.css`).
3. Back in GitHub Desktop, write a short summary, select **Commit to main**, then **Push origin**.

## Roll back
1. On github.com open the repository, then **Commits**.
2. Select the bad commit, then **Revert**, and merge the pull request it creates.

## Custom domain
Repository **Settings > Pages > Custom domain**, then add the DNS records GitHub shows at your domain provider.

## Replace the app icon
Replace the files in `public/icons/` and `public/favicon.ico` keeping the same names and pixel sizes.
