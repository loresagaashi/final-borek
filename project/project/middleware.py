from typing import Callable

from django.http import HttpRequest, HttpResponse


class SimpleCorsMiddleware:
    """
    Very small CORS middleware so the plain HTML/JS frontend can call the API.
    Allows all origins and basic HTTP methods/headers – suitable for demos/dev only.
    """

    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]):
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        if request.method == "OPTIONS":
            response = HttpResponse()
        else:
            response = self.get_response(request)

        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response


