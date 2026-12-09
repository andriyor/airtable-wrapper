from pathlib import Path

from sqlmodel import SQLModel, create_engine

engine = create_engine(f"sqlite:///{Path(__file__).parent.parent / 'database.db'}")


def init_db():
    SQLModel.metadata.create_all(engine)
