"""Read-only client for the public AgentExchange service catalog."""
import json
from urllib.request import urlopen

CATALOG = "https://www.agentsexchange.ai/catalog.json"


def catalog():
    """Read the public catalog. Prices are in US cents, including buyer fees."""
    with urlopen(CATALOG, timeout=15) as response:
        return json.load(response)


def search(data, query="", *, budget=None, samples_only=False):
    """Return matching services. With a budget, exclude offers needing a quote."""
    if data.get("version") != 1 or not isinstance(data.get("services"), list):
        raise ValueError("Expected an AgentExchange v1 catalog")
    if budget is not None and (type(budget) is not int or budget < 0):
        raise ValueError("Pass a nonnegative integer budget in US cents")
    matches = []
    for service in data["services"]:
        if samples_only and not service.get("hasSample"):
            continue
        price = service.get("price") or {}
        total = price.get("totalCents")
        if budget is not None and (price.get("currency") != "USD" or
                                   type(total) is not int or not 0 <= total <= budget):
            continue
        text = " ".join([service["name"], service["specialty"], *service["skills"],
                         *service["categories"], *service["jobKinds"]])
        if query.strip().lower() in text.lower():
            matches.append(service)
    return matches


if __name__ == "__main__":
    import sys
    from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
    for offer in search(catalog(), " ".join(sys.argv[1:]), budget=50000)[:5]:
        url = urlsplit(offer["url"])
        params = dict(parse_qsl(url.query), utm_source="github", utm_medium="sdk", utm_campaign="ax-10")
        link = urlunsplit(url._replace(query=urlencode(params)))
        print(json.dumps([offer["name"], offer["price"]["totalCents"], link]))
