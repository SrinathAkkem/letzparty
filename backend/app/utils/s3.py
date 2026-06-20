import boto3
from botocore.exceptions import ClientError
from fastapi import UploadFile
import uuid
from typing import Optional
import mimetypes

from app.core.config import settings

class S3Manager:
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        self.bucket = settings.AWS_S3_BUCKET
    
    async def upload_file(
        self, 
        file: UploadFile, 
        folder: str = "uploads"
    ) -> str:
        """
        Upload a file to S3 and return the public URL
        
        Args:
            file: FastAPI UploadFile object
            folder: S3 folder/prefix (e.g., 'profile-images', 'party-covers')
        
        Returns:
            Public URL of the uploaded file
        """
        try:
            # Generate unique filename
            file_extension = file.filename.split('.')[-1] if '.' in file.filename else ''
            unique_filename = f"{uuid.uuid4()}.{file_extension}"
            key = f"{folder}/{unique_filename}"
            
            # Get content type
            content_type = file.content_type or mimetypes.guess_type(file.filename)[0] or 'application/octet-stream'
            
            # Upload to S3
            self.s3_client.upload_fileobj(
                file.file,
                self.bucket,
                key,
                ExtraArgs={
                    'ContentType': content_type,
                    'ACL': 'public-read'
                }
            )
            
            # Return public URL
            url = f"https://{self.bucket}.s3.{settings.AWS_REGION}.amazonaws.com/{key}"
            return url
            
        except ClientError as e:
            print(f"Error uploading file: {e}")
            raise
    
    async def delete_file(self, url: str) -> bool:
        """
        Delete a file from S3 given its URL
        
        Args:
            url: The S3 URL of the file
            
        Returns:
            True if deleted successfully
        """
        try:
            # Extract key from URL
            key = url.split(f"{self.bucket}.s3.{settings.AWS_REGION}.amazonaws.com/")[1]
            
            self.s3_client.delete_object(
                Bucket=self.bucket,
                Key=key
            )
            return True
            
        except ClientError as e:
            print(f"Error deleting file: {e}")
            return False
    
    def generate_presigned_url(
        self, 
        key: str, 
        expiration: int = 3600
    ) -> Optional[str]:
        """
        Generate a presigned URL for temporary access
        
        Args:
            key: S3 object key
            expiration: URL expiration time in seconds
            
        Returns:
            Presigned URL
        """
        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket, 'Key': key},
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            print(f"Error generating presigned URL: {e}")
            return None

s3_manager = S3Manager()
