# static-site-ec2

A static portfolio website, deployed automatically to AWS EC2.

Git push → GitHub Actions → SSH/SCP → EC2 (Ubuntu + Nginx) → live website

**Live site:** http://3.106.184.203

## Server setup

1. Launch an Ubuntu Server LTS instance on a free-tier-eligible type.
2. Security group: HTTP (80) from anywhere, SSH (22) from **My IP** only.
3. Connect and install Nginx:

       ssh -i static-site-key.pem ubuntu@3.106.184.203
       sudo apt update && sudo apt install -y nginx rsync
       sudo systemctl enable --now nginx

## GitHub secrets

Add these under **Settings → Secrets and variables → Actions**. Never commit them.

| Secret | Value |
|---|---|
| `EC2_HOST` | Public IPv4 address |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Full contents of the `.pem` file |
| `EC2_KNOWN_HOSTS` | Output of `ssh-keyscan 3.106.184.203` |
| `AWS_REGION` | For example `ap-southeast-2` |
| `AWS_SG_ID` | Security group ID (`sg-...`) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Keys of an IAM user with only the policy below |

### Why AWS keys are needed

SSH is restricted to the administrator's IP, but GitHub runners use changing IPs. The workflow allows its own IP on port 22, deploys, then removes it, even if the deployment fails.

    {
      "Version": "2012-10-17",
      "Statement": [{
        "Effect": "Allow",
        "Action": ["ec2:AuthorizeSecurityGroupIngress", "ec2:RevokeSecurityGroupIngress"],
        "Resource": "arn:aws:ec2:REGION:ACCOUNT_ID:security-group/SG_ID"
      }]
    }

## Deployment

Push to `main`, or run it by hand from the **Actions** tab. The workflow:

1. Checks that the website files exist.
2. Loads the SSH key and checks the server's identity.
3. Copies the files to a temporary folder on EC2.
4. Publishes them to `/var/www/html`.
5. Runs `nginx -t` and reloads Nginx.
6. Confirms the live site is serving the new commit. The page footer shows its ID.

## Troubleshooting

| Problem | Try |
|---|---|
| Site does not open | Use `http://`, not `https://`. Check that port 80 is allowed |
| SSH times out from your laptop | Your IP has changed. Set the SSH rule to **My IP** again |
| `Permission denied (publickey)` | Check `EC2_USER` and paste the whole key, including the BEGIN and END lines |
| `Host key verification failed` | Update `EC2_KNOWN_HOSTS` |
| `UnauthorizedOperation` | Check the IAM policy's region, account ID and security group ID |
| Broke after stopping the instance | The IP changed. Update `EC2_HOST` and `EC2_KNOWN_HOSTS` |

## Cost

Uses one EC2 instance, its storage and a security group. Terminate the instance and delete the access key when the project is finished.
