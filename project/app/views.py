import json
from typing import Any

from django.http import HttpRequest, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Item


def _json_error(message: str, status: int = 400) -> JsonResponse:
    return JsonResponse({"success": False, "error": message}, status=status)


def _parse_body(request: HttpRequest) -> dict[str, Any]:
    try:
        if not request.body:
            return {}
        return json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        raise ValueError("Invalid JSON body")


@csrf_exempt
def item_list_create(request: HttpRequest) -> JsonResponse:
    if request.method == "GET":
        items = [item.to_dict() for item in Item.objects.all().order_by("-created_at")]
        return JsonResponse({"success": True, "items": items})

    if request.method == "POST":
        try:
            data = _parse_body(request)
        except ValueError as exc:
            return _json_error(str(exc), status=400)

        title = (data.get("title") or "").strip()
        if not title:
            return _json_error("Title is required.", status=400)

        description = data.get("description") or ""
        category = data.get("category") or ""
        is_active = bool(data.get("is_active", True))

        item = Item.objects.create(
            title=title,
            description=description,
            category=category,
            is_active=is_active,
        )
        return JsonResponse({"success": True, "item": item.to_dict()}, status=201)

    return _json_error("Method not allowed.", status=405)


@csrf_exempt
def item_detail(request: HttpRequest, item_id: int) -> JsonResponse:
    try:
        item = Item.objects.get(id=item_id)
    except Item.DoesNotExist:
        return _json_error("Item not found.", status=404)

    if request.method == "GET":
        return JsonResponse({"success": True, "item": item.to_dict()})

    if request.method == "PUT":
        try:
            data = _parse_body(request)
        except ValueError as exc:
            return _json_error(str(exc), status=400)

        if "title" in data:
            title = (data.get("title") or "").strip()
            if not title:
                return _json_error("Title cannot be empty.", status=400)
            item.title = title

        if "description" in data:
            item.description = data.get("description") or ""

        if "category" in data:
            item.category = data.get("category") or ""

        if "is_active" in data:
            item.is_active = bool(data.get("is_active"))

        item.save()
        return JsonResponse({"success": True, "item": item.to_dict()})

    if request.method == "DELETE":
        item.delete()
        return JsonResponse({"success": True})

    return _json_error("Method not allowed.", status=405)
