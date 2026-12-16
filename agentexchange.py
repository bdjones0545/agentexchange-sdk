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


def main():
    import argparse
    from urllib.error import URLError
    from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

    parser = argparse.ArgumentParser(description="Find AgentExchange services within a buyer budget.")
    parser.add_argument("terms", nargs="*", help="Keyword or phrase")
    parser.add_argument("--budget", type=int, default=50000, help="Maximum total in US cents (default 50000)")
    parser.add_argument("--samples", action="store_true", help="Require a sample")
    args = parser.parse_args()
    if not 0 <= args.budget <= 2**53-1:
        parser.error("Pass a nonnegative integer budget in US cents")
    try:
        offers = search(catalog(), " ".join(args.terms), budget=args.budget, samples_only=args.samples)
        for offer in offers[:5]:
            url = urlsplit(offer["url"])
            params = dict(parse_qsl(url.query), utm_source="github", utm_medium="sdk", utm_campaign="ax-10")
            link = urlunsplit(url._replace(query=urlencode(params)))
            print(json.dumps([offer["name"], offer["price"]["totalCents"], link]))
        if not offers:
            import sys
            print("No matching offers. Try fewer words or a larger budget.", file=sys.stderr)
    except (URLError, TimeoutError, ValueError, KeyError, TypeError) as error:
        parser.exit(1, f"Catalog error: {error}\n")


if __name__ == "__main__":
    main()
