import os
import asyncio
import pymysql
import pymysql.cursors
from google.cloud.sql.connector import Connector
from dotenv import load_dotenv
from typing import Any

load_dotenv()

# Initialize connector (reusable)
_connector = Connector()

class AsyncCursorWrapper:
    """Wrapper to make pymysql cursor work with async/await."""
    
    def __init__(self, cursor):
        self.cursor = cursor
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await asyncio.to_thread(self.cursor.close)
        return False
    
    async def execute(self, query: str, args: Any = None):
        """Execute a query asynchronously."""
        return await asyncio.to_thread(self.cursor.execute, query, args)
    
    async def fetchall(self):
        """Fetch all results asynchronously."""
        return await asyncio.to_thread(self.cursor.fetchall)
    
    async def fetchone(self):
        """Fetch one result asynchronously."""
        return await asyncio.to_thread(self.cursor.fetchone)
    
    async def fetchmany(self, size: int = None):
        """Fetch many results asynchronously."""
        if size is None:
            return await asyncio.to_thread(self.cursor.fetchmany)
        return await asyncio.to_thread(self.cursor.fetchmany, size)
    
    @property
    def rowcount(self):
        """Return the number of rows affected by the last execute."""
        return self.cursor.rowcount
    
    @property
    def lastrowid(self):
        """Return the last row id."""
        return self.cursor.lastrowid

class AsyncConnectionWrapper:
    """Wrapper to make pymysql.Connection work as an async context manager."""
    
    def __init__(self, conn: pymysql.Connection):
        self.conn = conn
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await asyncio.to_thread(self.conn.close)
        return False
    
    def cursor(self, cursor_class=None):
        """Create a cursor, optionally with a specific cursor class."""
        if cursor_class is None:
            cursor_class = pymysql.cursors.DictCursor
        cursor = self.conn.cursor(cursor_class)
        return AsyncCursorWrapper(cursor)

async def getconn() -> AsyncConnectionWrapper:
    """
    Get an async MySQL connection to Cloud SQL using Cloud SQL Python Connector.
    Supports both Cloud SQL connection strings (project:region:instance) and IP addresses.
    """
    # Get connection string - check DB_HOST first, then INSTANCE_CONNECTION_NAME
    connection_name = os.environ.get("DB_HOST") or os.environ.get("INSTANCE_CONNECTION_NAME")
    
    if not connection_name:
        raise ValueError("DB_HOST or INSTANCE_CONNECTION_NAME must be set")
    
    # Remove quotes if present
    connection_name = connection_name.strip('"\'')
    
    # Use Cloud SQL Connector to create connection (sync call, but we wrap it)
    # The connector handles Cloud SQL connection strings automatically
    def _connect():
        return _connector.connect(
            connection_name,
            "pymysql",
            user=os.environ.get("DB_USER"),
            password=os.environ.get("DB_PASS"),
            db=os.environ.get("DB_NAME"),
            autocommit=True
        )
    
    # Run the sync connector.connect in a thread pool to make it async
    conn = await asyncio.to_thread(_connect)
    
    return AsyncConnectionWrapper(conn)
