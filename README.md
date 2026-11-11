
# DevSecOps Pipeline

## Why We Created DevSecOps Pipeline ?

In the era of AI-generated applications, developers can build and deploy software faster than ever using tools like Claude Code and Gemini. However, security testing, vulnerability scanning, and production readiness are often overlooked.

Many developers lack experience with testing methodologies and production infrastructure such as Docker, Kubernetes, AWS EKS, load balancers, and monitoring.

We created DevSecOps Pipeline to bridge this gap a one-click npm package that provides ready-to-use security testing, automated CI/CD, containerization, cloud deployment, and monitoring.

Our goal is to make applications more secure and production-ready with minimal setup.

## How DevSecOps works ?

Using DevSecOps Pipeline is simple: just install the npm package, initialize your project, and configure your AWS account with the required IAM role, OIDC trust policy, EKS cluster, and GitHub Actions secrets. Once you push your code to GitHub, the pipeline automatically handles security testing, vulnerability scanning, dependency checks, Docker image building, Kubernetes deployment, load balancer configuration, and Prometheus monitoring. One package, minimal configuration, automated security and production-ready deployments.

## What DevSecOps do ?

First, the user installs the package using `npm install devsecops-pipeline` and initializes it with `npx devsecops-pipeline init`. This automatically generates all the required security testing, Docker, Kubernetes, and CI/CD files in the project's root directory. The user then pushes the project to GitHub and configures their AWS account by creating an IAM role with a custom trust policy and permission policy, setting up an EKS cluster, creating an access entry and a managed node group, and adding the IAM role ARN, AWS region, and EKS cluster name to GitHub Actions secrets and variables.

Once configured, the pipeline runs automatically whenever code is pushed to the `main` branch. It performs 10 OWASP security tests, application vulnerability checks, dependency scanning, and Gitleaks secret scanning. It then builds the Docker image, runs the container, scans the image for vulnerabilities, and pushes the verified image to the container registry. Next, it securely authenticates with AWS, deploys the application to Amazon EKS, configures Kubernetes services and load balancers, and enables Prometheus monitoring for pods and system resources.

The result is an automated workflow for security testing, containerization, production deployment, and continuous monitoring.
## Complete Pipeline WorkFlow 

![App Screenshot](https://github.com/user-attachments/assets/35a8c5b5-9aa7-45a3-b2c5-554384e93654)



# DevSecOps Pipeline – Installation & Configuration Guide

Follow these steps to integrate DevSecOps Pipeline into your application and automate security testing and production deployment.

## Step 1: Check Application Requirements

Before installing the package, make sure your application contains these four files in its root directory:

- `app.js`
- `server.js`
- `package.json`
- `package-lock.json`

## Step 2: Install and Initialize the Package

Open your project terminal and run:

```bash
npm install devsecops-pipeline
```

Initialize the package:

```bash
npx devsecops-pipeline init
```

This automatically generates the required security testing, Docker, Kubernetes, and GitHub Actions CI/CD files in your project root.

## Step 3: Configure API Security Tests

Navigate to:

```text
tests/scanner/
```

Configure the following JSON files:

- `delete.json`
- `get.json`
- `post.json`
- `put.json`

Wherever you find an empty API URL, replace it with the corresponding endpoint from your application.

Example:

```json
{
  "url": "https://your-domain.com/api/users"
}
```

Make sure each file contains the correct endpoint for its respective HTTP method.

## Step 4: Push Your Project to GitHub

Create a GitHub repository and push your project:

```bash
git add .
git commit -m "Initialize DevSecOps Pipeline"
git push origin main
```

The GitHub Actions workflow automatically triggers when code is pushed to the `main` branch.

## Step 5: Configure AWS IAM

Sign in to your AWS account and navigate to **IAM → Roles → Create Role**.

### 5.1 Create the IAM Deployment Role

- Select **Web Identity** as the trusted entity.
- Select GitHub's OIDC provider: `token.actions.githubusercontent.com`.
- Set the audience to `sts.amazonaws.com`.
- Configure repository and branch restrictions.

Use this custom trust policy, replacing the placeholders:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::YOUR_ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:YOUR_USERNAME/YOUR_REPOSITORY:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

### 5.2 Attach the Custom IAM Permission Policy

Create a custom IAM permission policy using the following starting example. Replace the placeholders with your actual AWS details.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "eks:DescribeCluster"
      ],
      "Resource": "arn:aws:eks:YOUR_REGION:YOUR_ACCOUNT_ID:cluster/YOUR_CLUSTER_NAME"
    }
  ]
}
```

**Note:** This is only a starting policy. It does not grant complete deployment permissions. Add the required ECR permissions if your workflow pushes images to Amazon ECR, along with the appropriate EKS access configuration.

### 5.3 Configure EKS Access Policies

Associate the required EKS access policy with your deployment role through an EKS Access Entry. Choose permissions appropriate to your deployment scope.

## Step 6: Create Your Amazon EKS Cluster

Navigate to **AWS Console → EKS → Clusters → Create Cluster**.

1. Create your EKS cluster.
2. Configure networking and cluster access.
3. Once the cluster is active, open its **Access** tab.
4. Create an Access Entry using the IAM deployment role ARN.
5. Associate the appropriate EKS access policy.

## Step 7: Create a Managed Node Group

Navigate to **EKS → Your Cluster → Compute → Add Node Group**.

Create a separate IAM role for your worker nodes and attach the required policies:

- `AmazonEKSWorkerNodePolicy`
- `AmazonEC2ContainerRegistryPullOnly`
- `AmazonEKS_CNI_Policy` (if using the node role for CNI permissions)

Configure your instance type, scaling capacity, and subnets, then create the node group.

## Step 8: Configure GitHub Actions Secrets and Variables

Open **GitHub Repository → Settings → Secrets and variables → Actions**.

### Repository Variables

| Name | Value |
|---|---|
| `AWS_REGION` | Your AWS region |
| `EKS_CLUSTER_NAME` | Your EKS cluster name |

### Repository Secrets

| Name | Value |
|---|---|
| `AWS_ROLE_ARN` | ARN of your GitHub Actions IAM deployment role |

## Step 9: Run Your Pipeline

Go to **GitHub → Actions** and rerun the workflow if required.

Your DevSecOps pipeline is now configured to automate:

- OWASP security testing and vulnerability checks.
- Dependency vulnerability scanning.
- Gitleaks secret detection.
- Docker image building and container execution.
- Docker image vulnerability scanning.
- Container image publishing.
- AWS authentication through GitHub OIDC.
- Kubernetes deployment to Amazon EKS.
- Load balancer configuration.
- Prometheus-based monitoring.

**Setup complete!**

Your application is now integrated with an automated DevSecOps workflow for security testing, containerization, cloud deployment, and continuous monitoring.

---

## Important Notes

1. Ensure the four required application files and scanner JSON paths match your package's actual compatibility requirements and generated folder structure.
2. The sample IAM permission policy is not sufficient on its own for deployment. Configure the required ECR permissions and EKS/Kubernetes authorization.
3. The node group policies listed are common managed-node-group permissions. If VPC CNI permissions are assigned to a dedicated IAM role, avoid duplicating them unnecessarily on the node role.
4. Ensure your EKS cluster has the required networking, Kubernetes add-ons, and image-pull access before running deployment.
## Step-by-step Execution Workflow 

![App Screenshot](https://github.com/user-attachments/assets/b97d7d7e-65d0-49f1-a91e-a12f8fd0d8a1)


## Security Testing & DevSecOps Tools

| Tool / Test | Use Case & How It Works |
|---|---|
| OWASP A01 – Broken Access Control | Tests whether users can access unauthorized resources or perform restricted actions. |
| OWASP A02 – Security Misconfiguration | Identifies insecure application settings, exposed configurations, and missing security headers. |
| OWASP A03 – Software Supply Chain Failures | Checks risks associated with vulnerable or compromised dependencies and software components. |
| OWASP A04 – Cryptographic Failures | Checks for weak encryption practices and exposure of sensitive information. |
| OWASP A05 – Injection | Tests whether malicious input can manipulate database queries or application commands. |
| OWASP A06 – Insecure Design | Checks for security weaknesses in application design and business logic. |
| OWASP A07 – Authentication Failures | Tests authentication mechanisms, login security, and session handling. |
| OWASP A08 – Software or Data Integrity Failures | Checks whether software updates, data, and application components can be tampered with. |
| OWASP A09 – Security Logging and Alerting Failures | Checks whether important security events are logged and handled appropriately. |
| OWASP A10 – Mishandling of Exceptional Conditions | Tests how the application handles unexpected errors, failures, and abnormal conditions. |
| Jest | JavaScript testing framework used to execute unit and automated test cases and validate application behavior. |
| Supertest | HTTP testing library used with Jest to send API requests and validate response status codes, headers, and response data. |
| Unit Testing | Tests individual functions or modules independently to verify that each component works correctly. |
| Integration Testing | Tests whether multiple application components, modules, and APIs work correctly together. |
| API Testing | Sends HTTP requests such as GET, POST, PUT, and DELETE to verify API endpoints and responses. |
| Trivy | Scans Docker images, filesystems, and dependencies for known vulnerabilities and security issues. |
| Prometheus | Collects and stores time-series metrics to monitor Kubernetes pods, systems, and application health. |
| Aqua Security | Provides container and cloud-native security tooling. Trivy is an open-source security scanner maintained by Aqua Security. |
| Gitleaks | Scans source code and Git history to detect exposed API keys, passwords, tokens, and other secrets. |
| OSV-Scanner | Identifies known vulnerabilities in open-source dependencies by checking package information against the OSV vulnerability database. |
| AWS STS GetCallerIdentity | Verifies which AWS IAM identity is currently authenticated by returning the AWS account ID, user ID, and ARN. |
## Conclusion

DevSecOps Pipeline simplifies the journey from application development to secure production deployment. By combining automated security testing, vulnerability scanning, Docker, Kubernetes, AWS EKS, and Prometheus monitoring into a single npm package, it helps developers identify security risks, automate deployments, and maintain application reliability.

**Our goal is to make secure, scalable, and production-ready application deployment accessible to every developer with minimal setup.**
## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

Copyright (c) 2026 Pushkar Kashyapi.
