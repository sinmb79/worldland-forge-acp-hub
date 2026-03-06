export type SearchParamValue = string | string[] | undefined;

export type AsyncSearchParams = Promise<Record<string, SearchParamValue>> | undefined;

export async function getSearchParams(searchParams: AsyncSearchParams) {
  return searchParams ? await searchParams : {};
}

export function getSingleParam(value: SearchParamValue) {
  return Array.isArray(value) ? value[0] : value;
}
