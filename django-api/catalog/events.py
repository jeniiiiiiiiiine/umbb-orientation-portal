import json
import os
import logging

logger = logging.getLogger(__name__)


def publish_event(event_type, payload):
    """
    Publishes domain events to RabbitMQ when available.
    Fails silently if RabbitMQ is not running locally so CRUD requests always succeed.
    """
    host = os.environ.get("RABBITMQ_HOST", "")
    if not host:
        return
    try:
        import pika
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(host=host, socket_timeout=1)
        )
        channel = connection.channel()
        channel.queue_declare(queue="umbb_catalog_events", durable=True)
        body = json.dumps({"event": event_type, "data": payload}, default=str)
        channel.basic_publish(
            exchange="",
            routing_key="umbb_catalog_events",
            body=body,
        )
        connection.close()
    except Exception as exc:
        logger.debug("RabbitMQ event skipped: %s", exc)
