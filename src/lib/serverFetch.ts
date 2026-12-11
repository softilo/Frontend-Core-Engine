
import { getDefaultCookieOptions } from "./cookieOptions"
import { getCookies, setCookie } from "./tokenHandler"

const parseSetCookie = (cookie: string): Record<string, string> => {
    const parsed: Record<string, string> = {}
    for (const part of cookie.split(";")) {
        const separatorIndex = part.indexOf("=")
        if (separatorIndex === -1) continue

        const key = part.slice(0, separatorIndex).trim()
        if (key) parsed[key] = part.slice(separatorIndex + 1).trim()
    }
    return parsed
}


const BackendURL =
    process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL

const buildRequestUrl = (endpoint: string): string | null => {
    if (!BackendURL) {
        return null
    }

    try {
        const normalizedBase = BackendURL.endsWith("/")
            ? BackendURL
            : `${BackendURL}/`
        const normalizedEndpoint = endpoint.startsWith("/")
            ? endpoint.slice(1)
            : endpoint

        return new URL(normalizedEndpoint, normalizedBase).toString()
    } catch {
        return null
    }
}

const refreshAccessToken = async (): Promise<string | null> => {
    const refreshToken = await getCookies("refreshToken")
    if (!refreshToken) return null

    const requestUrl = buildRequestUrl("/auth/refresh-token")
    if (!requestUrl) return null

    const res = await fetch(requestUrl, {
        method: "POST",
        headers: {
            Cookie: `refreshToken=${refreshToken}`,
        },
        cache: "no-store",
    })

    if (!res.ok) return null

    let accessTokenObject: Record<string, string | undefined> | null = null
    let refreshTokenObject: Record<string, string | undefined> | null = null

    const setCookieHeaders = res.headers.getSetCookie()
    if (setCookieHeaders?.length) {
        for (const cookie of setCookieHeaders) {
            const parsedCookie = parseSetCookie(cookie)
            if (parsedCookie.accessToken) accessTokenObject = parsedCookie
            if (parsedCookie.refreshToken) refreshTokenObject = parsedCookie
        }
    }

    if (!accessTokenObject?.accessToken) return null

    try {
        await setCookie("accessToken", accessTokenObject.accessToken, {
            ...getDefaultCookieOptions(),
            maxAge: Number(accessTokenObject["max-age"]) || 3600,
        })

        if (refreshTokenObject?.refreshToken) {
            await setCookie("refreshToken", refreshTokenObject.refreshToken, {
                ...getDefaultCookieOptions(),
                maxAge: Number(refreshTokenObject["max-age"]) || 7776000,
            })
        }
    } catch (error) {
        console.warn("Unable to update cookies in this context:", error)
    }

    return accessTokenObject.accessToken
}

const serverFetchHelper = async (
    endpoint: string,
    options: RequestInit,
    allowRetry = true
): Promise<Response> => {
    const { headers, ...restOptions } = options
    const accessToken = await getCookies("accessToken")
    const refreshToken = await getCookies("refreshToken")
    const requestUrl = buildRequestUrl(endpoint)

    if (!requestUrl) {
        console.error("Server fetch error: Backend URL is missing or invalid")
        return new Response(
            JSON.stringify({
                success: false,
                message: "Backend URL is missing or invalid",
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        )
    }

    const requestHeaders = new Headers(headers)
    const authCookies = [
        accessToken ? `accessToken=${accessToken}` : null,
        refreshToken ? `refreshToken=${refreshToken}` : null,
    ].filter(Boolean)

    if (authCookies.length > 0) {
        requestHeaders.set("Cookie", authCookies.join("; "))
    }

    try {
        const response = await fetch(requestUrl, {
            headers: requestHeaders,
            cache: restOptions.cache ?? "no-store",
            ...restOptions
        })
        if (response.status === 401 && refreshToken && allowRetry) {
            const newAccessToken = await refreshAccessToken()
            if (newAccessToken) {
                const retryHeaders = new Headers(headers)
                retryHeaders.set(
                    "Cookie",
                    [
                        `accessToken=${newAccessToken}`,
                        refreshToken ? `refreshToken=${refreshToken}` : null,
                    ]
                        .filter(Boolean)
                        .join("; ")
                )
                return serverFetchHelper(endpoint, { ...restOptions, headers: retryHeaders }, false)
            }
        }
        return response
    } catch (error) {
        console.error("Server fetch network error:", error)
        return new Response(
            JSON.stringify({
                success: false,
                message: "Failed to connect to backend service",
            }),
            {
                status: 503,
                headers: { "Content-Type": "application/json" },
            }
        )
    }


}

export const serverFetch = {
    get: async (endpoint: string, options: RequestInit = {}): Promise<Response> => serverFetchHelper(endpoint, { ...options, method: "GET" }),

    post: async (endpoint: string, options: RequestInit = {}): Promise<Response> => serverFetchHelper(endpoint, { ...options, method: "POST" }),

    put: async (endpoint: string, options: RequestInit = {}): Promise<Response> => serverFetchHelper(endpoint, { ...options, method: "PUT" }),

    patch: async (endpoint: string, options: RequestInit = {}): Promise<Response> => serverFetchHelper(endpoint, { ...options, method: "PATCH" }),

    delete: async (endpoint: string, options: RequestInit = {}): Promise<Response> => serverFetchHelper(endpoint, { ...options, method: "DELETE" }),

}
