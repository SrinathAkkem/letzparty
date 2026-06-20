# LetzParty Infrastructure

Infrastructure as Code (IaC) and deployment configurations for LetzParty platform.

## Overview

This directory will contain infrastructure definitions for deploying the LetzParty platform to cloud environments.

## Planned Infrastructure

### Cloud Provider
- Primary: AWS
- Services: ECS/EKS, RDS PostgreSQL, ElastiCache Redis, S3, CloudFront, Route53

### Infrastructure Tools
- **IaC**: Terraform or AWS CDK
- **Container Orchestration**: ECS or Kubernetes (EKS)
- **CI/CD**: GitHub Actions or GitLab CI
- **Monitoring**: CloudWatch, DataDog, or New Relic
- **Logging**: CloudWatch Logs or ELK Stack

## Directory Structure (Planned)

```
infrastructure/
├── terraform/          # Terraform configurations
│   ├── environments/   # Dev, staging, production
│   ├── modules/        # Reusable modules
│   └── variables/      # Environment variables
├── kubernetes/         # K8s manifests (if using EKS)
│   ├── deployments/
│   ├── services/
│   └── ingress/
├── docker/             # Dockerfiles and compose
└── scripts/            # Deployment scripts
```

## Deployment Environments

### Development
- Local Docker Compose setup
- Database: PostgreSQL container
- Cache: Redis container
- Backend: FastAPI container

### Staging
- AWS ECS or EKS
- RDS PostgreSQL (small instance)
- ElastiCache Redis
- S3 for media storage
- CloudFront CDN

### Production
- AWS ECS or EKS with auto-scaling
- RDS PostgreSQL (Multi-AZ, read replicas)
- ElastiCache Redis (cluster mode)
- S3 with lifecycle policies
- CloudFront with custom domain
- WAF for security
- Route53 for DNS

## Getting Started

### Local Development

Use Docker Compose from the project root:

```bash
docker-compose up -d
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Backend API (port 8000)

### Cloud Deployment

(Coming soon - will include Terraform/CDK scripts)

## Security

- All secrets stored in AWS Secrets Manager or Parameter Store
- VPC with private subnets for database and cache
- Security groups with minimal access
- SSL/TLS everywhere
- Regular security patches and updates

## Monitoring

- Application metrics via CloudWatch
- Database performance insights
- API gateway metrics
- Alert notifications via SNS/Email

## Backup & Recovery

- Daily automated RDS snapshots (7-day retention)
- S3 cross-region replication for media
- Point-in-time recovery enabled
- Disaster recovery runbook

## Cost Optimization

- Auto-scaling based on demand
- Spot instances for non-critical workloads
- S3 Intelligent-Tiering for storage
- Reserved instances for steady-state workloads

## License

Proprietary - All rights reserved
