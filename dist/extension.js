var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../node_modules/@opencode/client/dist/chunks/contract-9rqn6x4v.js
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __defProp2, __returnValue, __export2;
var init_contract_9rqn6x4v = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-9rqn6x4v.js"() {
    __defProp2 = Object.defineProperty;
    __returnValue = (v) => v;
    __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, {
          get: all[name],
          enumerable: true,
          configurable: true,
          set: __exportSetter.bind(all, name)
        });
    };
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-gecjxyvt.js
function make7(connect) {
  let current;
  const capacity = 4096;
  function stop2(connection) {
    connection.connected = void 0;
    connection.controller.abort();
    if (current === connection)
      current = void 0;
  }
  async function run2(connection) {
    let iterator;
    let completion = {};
    try {
      if (connection.controller.signal.aborted)
        return;
      iterator = connect(connection.controller.signal, () => {
        connection.subscribers.forEach((subscriber) => subscriber.activity?.());
      })[Symbol.asyncIterator]();
      while (!connection.controller.signal.aborted) {
        const item = await iterator.next();
        if (item.done || connection.controller.signal.aborted)
          break;
        if (item.value.type === "server.connected")
          connection.connected = item.value;
        connection.subscribers.forEach((subscriber) => subscriber.push(item.value));
      }
    } catch (error) {
      completion = { error };
    } finally {
      stop2(connection);
      try {
        await iterator?.return?.();
      } catch (error) {
        if (!("error" in completion))
          completion = { error };
      }
      connection.subscribers.forEach((subscriber) => subscriber.finish(completion));
    }
  }
  return {
    subscribe(options) {
      return {
        [Symbol.asyncIterator]() {
          const pending = [];
          const queued = [];
          let started = false;
          let completion;
          let connection;
          const types = options?.types?.length ? new Set(options.types) : void 0;
          const selected = (value) => !types || value.type === "server.connected" || types.has(value.type);
          function finish(result, discard = true) {
            completion = result;
            if (discard)
              queued.length = 0;
            options?.signal?.removeEventListener("abort", abort);
            if (connection?.subscribers.delete(subscriber) && !connection.subscribers.size)
              stop2(connection);
            pending.splice(0).forEach((request) => {
              if ("error" in result)
                request.reject(result.error);
              else
                request.resolve({ done: true, value: void 0 });
            });
          }
          function abort() {
            finish({});
          }
          const subscriber = {
            activity: options?.onActivity,
            finish(result) {
              finish(result, false);
            },
            push(value) {
              if (completion)
                return;
              if (!selected(value))
                return;
              const request = pending.shift();
              if (request) {
                request.resolve({ done: false, value });
                return;
              }
              if (queued.length === capacity) {
                finish({ error: new Error(`Event subscriber exceeded its ${capacity}-event capacity`) });
                return;
              }
              queued.push(value);
            }
          };
          function start() {
            if (completion)
              return;
            const fresh = !current;
            connection = current ?? {
              controller: new AbortController(),
              subscribers: /* @__PURE__ */ new Set()
            };
            current = connection;
            connection.subscribers.add(subscriber);
            if (connection.connected)
              subscriber.push(connection.connected);
            if (fresh)
              run2(connection);
          }
          return {
            next() {
              const value = queued.shift();
              if (value)
                return Promise.resolve({ done: false, value });
              if (completion) {
                if ("error" in completion)
                  return Promise.reject(completion.error);
                return Promise.resolve({ done: true, value: void 0 });
              }
              if (options?.signal?.aborted) {
                abort();
                return Promise.resolve({ done: true, value: void 0 });
              }
              const request = Promise.withResolvers();
              pending.push(request);
              if (!started) {
                started = true;
                options?.signal?.addEventListener("abort", abort, { once: true });
                start();
              }
              return request.promise;
            },
            return() {
              finish({});
              return Promise.resolve({ done: true, value: void 0 });
            }
          };
        }
      };
    }
  };
}
var exports_shared_events;
var init_contract_gecjxyvt = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-gecjxyvt.js"() {
    init_contract_9rqn6x4v();
    exports_shared_events = {};
    __export2(exports_shared_events, {
      SharedEvents: () => exports_shared_events,
      make: () => make7
    });
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-nwcpakzx.js
var ClientError3;
var init_contract_nwcpakzx = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-nwcpakzx.js"() {
    ClientError3 = class extends Error {
      reason;
      name = "ClientError";
      constructor(reason, options) {
        const detail = options?.detail ?? (options?.cause instanceof Error ? options.cause.message : void 0);
        super(detail ? `${reason}: ${detail}` : reason, options);
        this.reason = reason;
      }
    };
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-qdgaygb4.js
function make6(options) {
  const fetch2 = options.fetch ?? globalThis.fetch;
  const prepare = (descriptor, requestOptions) => {
    const baseUrl = new URL(options.baseUrl);
    if (!baseUrl.pathname.endsWith("/"))
      baseUrl.pathname += "/";
    const url = new URL(descriptor.path.slice(1), baseUrl);
    for (const [key, value] of Object.entries(descriptor.query ?? {}))
      appendQuery(url.searchParams, key, value);
    const headers = new Headers(options.headers);
    for (const [key, value] of Object.entries(descriptor.headers ?? {})) {
      if (value !== void 0 && value !== null)
        headers.set(key, String(value));
    }
    for (const [key, value] of new Headers(requestOptions?.headers))
      headers.set(key, value);
    if (descriptor.body !== void 0 && !headers.has("content-type"))
      headers.set("content-type", descriptor.binaryBody ? "application/octet-stream" : "application/json");
    return {
      url,
      init: {
        method: descriptor.method,
        signal: requestOptions?.signal,
        headers,
        body: descriptor.body === void 0 ? void 0 : descriptor.binaryBody ? descriptor.body : JSON.stringify(descriptor.body)
      }
    };
  };
  const execute = async (descriptor, requestOptions) => {
    try {
      const prepared = prepare(descriptor, requestOptions);
      return await fetch2(prepared.url, prepared.init);
    } catch (cause) {
      throw new ClientError3("Transport", { cause });
    }
  };
  const responseError = async (response, descriptor) => {
    if (descriptor.declaredStatuses.includes(response.status))
      throw declared(await json(response));
    try {
      await response.body?.cancel();
    } catch {
    }
    throw new ClientError3("UnexpectedStatus", { cause: { status: response.status }, detail: String(response.status) });
  };
  const request = async (descriptor, requestOptions) => {
    const response = await execute(descriptor, requestOptions);
    if (response.status !== descriptor.successStatus)
      return responseError(response, descriptor);
    if (descriptor.binary)
      return new Uint8Array(await response.arrayBuffer());
    if (descriptor.empty) {
      try {
        await response.body?.cancel();
      } catch {
      }
      return;
    }
    return await json(response);
  };
  const sse = (descriptor, requestOptions) => ({
    async *[Symbol.asyncIterator]() {
      const response = await execute(descriptor, requestOptions);
      if (response.status !== descriptor.successStatus)
        await responseError(response, descriptor);
      if (!isContentType(response, "text/event-stream")) {
        try {
          await response.body?.cancel();
        } catch {
        }
        throw new ClientError3("UnsupportedContentType", { detail: response.headers.get("content-type") });
      }
      if (response.body === null)
        throw new ClientError3("MalformedResponse");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      try {
        while (true) {
          let next;
          try {
            next = await reader.read();
          } catch (cause) {
            throw new ClientError3("Transport", { cause });
          }
          if (!next.done)
            requestOptions?.onActivity?.();
          buffer += decoder.decode(next.value, { stream: !next.done });
          if (buffer.length > maxSseEventBytes)
            throw new ClientError3("SseEventTooLarge");
          const trailingCarriageReturn = !next.done && buffer.endsWith("\r");
          if (trailingCarriageReturn)
            buffer = buffer.slice(0, -1);
          buffer = buffer.replaceAll(`\r
`, `
`).replaceAll("\r", `
`);
          if (trailingCarriageReturn)
            buffer += "\r";
          if (next.done && buffer !== "")
            buffer += `

`;
          let boundary = buffer.indexOf(`

`);
          while (boundary >= 0) {
            const block = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const data = block.split(`
`).flatMap((line) => line.startsWith("data:") ? [line.slice(5).trimStart()] : []).join(`
`);
            if (data !== "") {
              try {
                yield JSON.parse(data);
              } catch (cause) {
                throw new ClientError3("MalformedResponse", { cause });
              }
            }
            boundary = buffer.indexOf(`

`);
          }
          if (next.done)
            return;
        }
      } finally {
        try {
          await reader.cancel();
        } catch {
        }
        reader.releaseLock();
      }
    }
  });
  const client = {
    server: {
      info: (requestOptions) => request({ method: "GET", path: `/api/info`, successStatus: 200, declaredStatuses: [400, 401], empty: false }, requestOptions),
      pair: (requestOptions) => request({ method: "POST", path: `/api/pair`, successStatus: 200, declaredStatuses: [400, 401], empty: false }, requestOptions),
      connect: (input, requestOptions) => request({
        method: "GET",
        path: `/auth/connect/${encodeURIComponent(input.code)}`,
        successStatus: 200,
        declaredStatuses: [400, 401],
        empty: false
      }, requestOptions)
    },
    location: {
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/location`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      reload: (requestOptions) => request({
        method: "POST",
        path: `/api/location/reload`,
        successStatus: 204,
        declaredStatuses: [400, 401, 503],
        empty: true
      }, requestOptions)
    },
    agent: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/agent`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/agent/${encodeURIComponent(input.agentID)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    plugin: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/plugin`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      gui: (input, requestOptions) => request({
        method: "GET",
        path: `/api/plugin/gui`,
        query: { location: input["location"], id: input["id"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      check: (input, requestOptions) => request({
        method: "POST",
        path: `/api/plugin/check`,
        query: { location: input?.["location"] },
        body: { target: input?.["target"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      update: (input, requestOptions) => request({
        method: "POST",
        path: `/api/plugin/update`,
        query: { location: input["location"] },
        body: { targets: input["targets"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404, 503],
        empty: true
      }, requestOptions)
    },
    session: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session`,
        query: {
          limit: input?.["limit"],
          order: input?.["order"],
          search: input?.["search"],
          parentID: input?.["parentID"],
          archived: input?.["archived"],
          directory: input?.["directory"],
          project: input?.["project"],
          subpath: input?.["subpath"],
          cursor: input?.["cursor"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401],
        empty: false
      }, requestOptions),
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session`,
        body: {
          id: input?.["id"],
          parentID: input?.["parentID"],
          title: input?.["title"],
          agent: input?.["agent"],
          model: input?.["model"],
          location: input?.["location"],
          metadata: input?.["metadata"],
          permissions: input?.["permissions"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      active: (requestOptions) => request({
        method: "GET",
        path: `/api/session/active`,
        successStatus: 200,
        declaredStatuses: [400, 401],
        empty: false
      }, requestOptions).then((value) => value.data),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}`,
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      remove: (input, requestOptions) => request({
        method: "DELETE",
        path: `/api/session/${encodeURIComponent(input.sessionID)}`,
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      fork: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/fork`,
        body: { before: input["before"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      switchAgent: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/agent`,
        body: { agent: input["agent"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      switchModel: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/model`,
        body: { model: input["model"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      update: (input, requestOptions) => request({
        method: "PATCH",
        path: `/api/session/${encodeURIComponent(input.sessionID)}`,
        body: {
          title: input["title"],
          metadata: input["metadata"],
          permissions: input["permissions"],
          archived: input["archived"]
        },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      move: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/move`,
        body: { directory: input["directory"], delivery: input["delivery"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      prompt: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/prompt`,
        body: {
          id: input["id"],
          text: input["text"],
          files: input["files"],
          agents: input["agents"],
          skills: input["skills"],
          metadata: input["metadata"],
          delivery: input["delivery"],
          resume: input["resume"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 409],
        empty: false
      }, requestOptions).then((value) => value.data),
      command: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/command`,
        body: {
          name: input["name"],
          text: input["text"],
          files: input["files"],
          agents: input["agents"],
          skills: input["skills"],
          delivery: input["delivery"]
        },
        successStatus: 204,
        declaredStatuses: [400, 401, 404, 500],
        empty: true
      }, requestOptions),
      synthetic: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/synthetic`,
        body: {
          id: input["id"],
          text: input["text"],
          description: input["description"],
          metadata: input["metadata"],
          delivery: input["delivery"],
          resume: input["resume"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 409],
        empty: false
      }, requestOptions).then((value) => value.data),
      shell: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/shell`,
        body: { id: input["id"], command: input["command"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      compact: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/compact`,
        body: { id: input["id"], delivery: input["delivery"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 409],
        empty: false
      }, requestOptions).then((value) => value.data),
      revert: {
        stage: (input, requestOptions) => request({
          method: "POST",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/revert/stage`,
          body: { messageID: input["messageID"], files: input["files"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 409, 500],
          empty: false
        }, requestOptions).then((value) => value.data),
        clear: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/revert`,
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 409, 500],
          empty: true
        }, requestOptions),
        commit: (input, requestOptions) => request({
          method: "POST",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/revert/commit`,
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 409],
          empty: true
        }, requestOptions)
      },
      context: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/context`,
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 500],
        empty: false
      }, requestOptions).then((value) => value.data),
      diff: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/diff`,
        query: { from: input["from"], to: input["to"], context: input["context"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 500],
        empty: false
      }, requestOptions).then((value) => value.data),
      inbox: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/inbox`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        cancel: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/inbox/${encodeURIComponent(input.inboxID)}`,
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        update: (input, requestOptions) => request({
          method: "PATCH",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/inbox/${encodeURIComponent(input.inboxID)}`,
          body: { delivery: input["delivery"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 409],
          empty: true
        }, requestOptions)
      },
      generate: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/generate`,
        body: { prompt: input["prompt"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions).then((value) => value.data),
      interrupt: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/interrupt`,
        query: { resume: input["resume"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      background: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/background`,
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      message: {
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/message/${encodeURIComponent(input.messageID)}`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data)
      },
      form: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/form`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        create: (input, requestOptions) => request({
          method: "POST",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/form`,
          body: { id: input["id"], title: input["title"], metadata: input["metadata"], fields: input["fields"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 409],
          empty: false
        }, requestOptions).then((value) => value.data),
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/form/${encodeURIComponent(input.formID)}`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        reply: (input, requestOptions) => request({
          method: "POST",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/form/${encodeURIComponent(input.formID)}/reply`,
          body: { answer: input["answer"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 409],
          empty: true
        }, requestOptions),
        cancel: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/session/${encodeURIComponent(input.sessionID)}/form/${encodeURIComponent(input.formID)}`,
          query: { message: input["message"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 409],
          empty: true
        }, requestOptions)
      },
      environment: (input, requestOptions) => request({
        method: "PUT",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/environment`,
        body: { variables: input["variables"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      view: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/view`,
        body: { idle: input["idle"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions)
    },
    experimental: {
      session: {
        stats: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/session/stats`,
          query: {
            from: input?.["from"],
            to: input?.["to"],
            project: input?.["project"],
            timezone: input?.["timezone"],
            tools: input?.["tools"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401],
          empty: false
        }, requestOptions).then((value) => value.data),
        import: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/session/import`,
          body: { info: input["info"], messages: input["messages"], location: input["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 409],
          empty: false
        }, requestOptions).then((value) => value.data),
        export: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/export`,
          query: { sanitize: input["sanitize"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 500],
          empty: false
        }, requestOptions).then((value) => value.data),
        skill: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/skill`,
          body: { id: input["id"], resume: input["resume"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        wait: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/wait`,
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 503],
          empty: true
        }, requestOptions),
        instructions: {
          entry: {
            list: (input, requestOptions) => request({
              method: "GET",
              path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/instructions/entries`,
              successStatus: 200,
              declaredStatuses: [400, 401, 404],
              empty: false
            }, requestOptions).then((value) => value.data),
            put: (input, requestOptions) => request({
              method: "PUT",
              path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/instructions/entries/${encodeURIComponent(input.key)}`,
              body: { value: input["value"] },
              successStatus: 204,
              declaredStatuses: [400, 401, 404, 413],
              empty: true
            }, requestOptions),
            remove: (input, requestOptions) => request({
              method: "DELETE",
              path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/instructions/entries/${encodeURIComponent(input.key)}`,
              successStatus: 204,
              declaredStatuses: [400, 401, 404],
              empty: true
            }, requestOptions)
          }
        },
        log: (input, requestOptions) => sse({
          method: "GET",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/log`,
          query: { after: input["after"], follow: input["follow"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions)
      },
      generate: {
        text: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/generate/text`,
          body: { prompt: input["prompt"], model: input["model"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 422, 502, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        image: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/generate/image`,
          body: {
            model: input["model"],
            prompt: input["prompt"],
            images: input["images"],
            n: input["n"],
            aspect: input["aspect"],
            resolution: input["resolution"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 422, 502, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        decisions: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/generate/decisions`,
          body: { model: input["model"], input: input["input"], questions: input["questions"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 422, 502, 503],
          empty: false
        }, requestOptions).then((value) => value.data)
      },
      voice: {
        models: (requestOptions) => request({
          method: "GET",
          path: `/api/experimental/voice/models`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        session: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/voice/session`,
          body: { model: input["model"], session: input["session"], transport: input["transport"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 503],
          empty: false
        }, requestOptions).then((value) => value.data)
      },
      integration: {
        wellknown: {
          add: (input, requestOptions) => request({
            method: "POST",
            path: `/api/experimental/integration/wellknown`,
            query: { location: input["location"] },
            body: { url: input["url"] },
            successStatus: 204,
            declaredStatuses: [400, 401, 404],
            empty: true
          }, requestOptions)
        }
      },
      mcp: {
        add: (input, requestOptions) => request({
          method: "PUT",
          path: `/api/experimental/mcp/${encodeURIComponent(input.server)}`,
          query: { location: input["location"] },
          body: { config: input["config"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        remove: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/experimental/mcp/${encodeURIComponent(input.server)}`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        connect: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/mcp/${encodeURIComponent(input.server)}/connect`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        disconnect: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/mcp/${encodeURIComponent(input.server)}/disconnect`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        client: {
          token: (input, requestOptions) => request({
            method: "POST",
            path: `/api/experimental/client-mcp/token`,
            query: { location: input["location"], name: input["name"] },
            headers: { "x-opencode-ticket": input["x-opencode-ticket"] },
            successStatus: 200,
            declaredStatuses: [400, 401, 403, 404],
            empty: false
          }, requestOptions)
        }
      },
      file: {
        write: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/fs/write`,
          query: { location: input["location"], path: input["path"] },
          body: input["payload"],
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false,
          binaryBody: true
        }, requestOptions),
        watch: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/fs/watch`,
          query: { location: input["location"] },
          body: { path: input["path"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 503],
          empty: true
        }, requestOptions),
        unwatch: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/experimental/fs/watch`,
          query: { location: input["location"] },
          body: { path: input["path"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions)
      },
      persistentPty: {
        read: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/terminal/read`,
          query: { lines: input["lines"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/terminal`,
          successStatus: 200,
          declaredStatuses: [400, 401, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        create: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/session/${encodeURIComponent(input.sessionID)}/terminal`,
          body: {
            command: input["command"],
            args: input["args"],
            cwd: input["cwd"],
            title: input["title"],
            env: input["env"],
            size: input["size"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        shutdown: (requestOptions) => request({
          method: "POST",
          path: `/api/experimental/persistent-pty/shutdown`,
          successStatus: 204,
          declaredStatuses: [400, 401, 503],
          empty: true
        }, requestOptions),
        handoff: (requestOptions) => request({
          method: "POST",
          path: `/api/experimental/persistent-pty/handoff`,
          successStatus: 200,
          declaredStatuses: [400, 401, 503],
          empty: false
        }, requestOptions),
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/persistent-pty/${encodeURIComponent(input.ptyID)}`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        update: (input, requestOptions) => request({
          method: "PUT",
          path: `/api/experimental/persistent-pty/${encodeURIComponent(input.ptyID)}`,
          body: { attachmentID: input["attachmentID"], size: input["size"], title: input["title"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 501, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        snapshot: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/persistent-pty/${encodeURIComponent(input.ptyID)}/snapshot`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 503],
          empty: false
        }, requestOptions).then((value) => value.data),
        remove: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/experimental/persistent-pty/${encodeURIComponent(input.ptyID)}`,
          successStatus: 204,
          declaredStatuses: [400, 401, 404, 503],
          empty: true
        }, requestOptions),
        connectToken: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/persistent-pty/${encodeURIComponent(input.ptyID)}/connect-token`,
          headers: { "x-opencode-ticket": input["x-opencode-ticket"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions).then((value) => value.data)
      },
      media: {
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/media/${encodeURIComponent(input.hash)}`,
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false,
          binary: true
        }, requestOptions)
      },
      schedule: {
        create: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/schedule`,
          body: {
            sessionID: input["sessionID"],
            name: input["name"],
            when: input["when"],
            if: input["if"],
            until: input["until"],
            ends: input["ends"],
            prompt: input["prompt"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/schedule`,
          query: { sessionID: input["sessionID"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/schedule/${encodeURIComponent(input.scheduleID)}`,
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        pause: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/schedule/${encodeURIComponent(input.scheduleID)}/pause`,
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        resume: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/schedule/${encodeURIComponent(input.scheduleID)}/resume`,
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        delete: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/experimental/schedule/${encodeURIComponent(input.scheduleID)}`,
          successStatus: 204,
          declaredStatuses: [400, 401, 403, 404],
          empty: true
        }, requestOptions)
      },
      artifacts: {
        providers: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/artifacts/providers`,
          query: { location: input?.["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions),
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/artifacts`,
          query: { location: input?.["location"], sessionID: input?.["sessionID"], provider: input?.["provider"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions),
        create: (input, requestOptions) => request({
          method: "POST",
          path: `/api/experimental/artifacts`,
          query: { location: input["location"] },
          body: {
            title: input["title"],
            files: input["files"],
            entry: input["entry"],
            provider: input["provider"],
            sessionID: input["sessionID"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions),
        get: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/artifacts/${encodeURIComponent(input.artifactID)}`,
          query: { location: input["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions),
        update: (input, requestOptions) => request({
          method: "PATCH",
          path: `/api/experimental/artifacts/${encodeURIComponent(input.artifactID)}`,
          query: { location: input["location"] },
          body: {
            title: input["title"],
            files: input["files"],
            entry: input["entry"],
            sessionID: input["sessionID"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false
        }, requestOptions),
        delete: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/experimental/artifacts/${encodeURIComponent(input.artifactID)}`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: true
        }, requestOptions),
        view: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/artifacts/${encodeURIComponent(input.artifactID)}/view/${encodePath(input.path)}`,
          query: { location: input["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404, 503],
          empty: false,
          binary: true
        }, requestOptions)
      },
      job: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/job`,
          query: {
            sessionID: input?.["sessionID"],
            kind: input?.["kind"],
            status: input?.["status"],
            descendants: input?.["descendants"]
          },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data)
      },
      migration: {
        v1: {
          status: (requestOptions) => request({
            method: "GET",
            path: `/api/experimental/migration/v1`,
            successStatus: 200,
            declaredStatuses: [400, 401],
            empty: false
          }, requestOptions)
        }
      },
      usage: {
        limits: (input, requestOptions) => request({
          method: "GET",
          path: `/api/experimental/usage/limits`,
          query: { location: input?.["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 503],
          empty: false
        }, requestOptions)
      },
      config: {
        update: (input, requestOptions) => request({
          method: "PATCH",
          path: `/api/experimental/config`,
          body: { shell: input["shell"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions)
      }
    },
    message: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/message`,
        query: { limit: input["limit"], order: input["order"], cursor: input["cursor"], type: input["type"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 500],
        empty: false
      }, requestOptions)
    },
    model: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/model`,
        query: { location: input?.["location"], types: input?.["types"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions),
      default: (input, requestOptions) => request({
        method: "GET",
        path: `/api/model/default`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions)
    },
    provider: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/provider`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/provider/${encodeURIComponent(input.providerID)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions)
    },
    integration: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/integration`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/integration/${encodeURIComponent(input.integrationID)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      connect: {
        key: (input, requestOptions) => request({
          method: "POST",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/key`,
          query: { location: input["location"] },
          body: { key: input["key"], answer: input["answer"], label: input["label"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        external: (input, requestOptions) => request({
          method: "POST",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/external`,
          query: { location: input["location"] },
          body: { methodID: input["methodID"], answer: input["answer"], label: input["label"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions)
      },
      oauth: {
        connect: (input, requestOptions) => request({
          method: "POST",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/oauth`,
          query: { location: input["location"] },
          body: { methodID: input["methodID"], answer: input["answer"], label: input["label"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions),
        status: (input, requestOptions) => request({
          method: "GET",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/oauth/${encodeURIComponent(input.attemptID)}`,
          query: { location: input["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions),
        complete: (input, requestOptions) => request({
          method: "POST",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/oauth/${encodeURIComponent(input.attemptID)}/complete`,
          query: { location: input["location"] },
          body: { code: input["code"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions),
        cancel: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/oauth/${encodeURIComponent(input.attemptID)}`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions)
      },
      command: {
        connect: (input, requestOptions) => request({
          method: "POST",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/command`,
          query: { location: input["location"] },
          body: { methodID: input["methodID"], label: input["label"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions),
        status: (input, requestOptions) => request({
          method: "GET",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/command/${encodeURIComponent(input.attemptID)}`,
          query: { location: input["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions),
        cancel: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/integration/${encodeURIComponent(input.integrationID)}/connect/command/${encodeURIComponent(input.attemptID)}`,
          query: { location: input["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401, 404],
          empty: true
        }, requestOptions)
      }
    },
    mcp: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/mcp`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      resource: {
        catalog: (input, requestOptions) => request({
          method: "GET",
          path: `/api/mcp/resource`,
          query: { location: input?.["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions)
      }
    },
    credential: {
      list: (requestOptions) => request({ method: "GET", path: `/api/credential`, successStatus: 200, declaredStatuses: [400, 401], empty: false }, requestOptions).then((value) => value.data),
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/credential`,
        body: {
          id: input["id"],
          integrationID: input["integrationID"],
          label: input["label"],
          value: input["value"],
          activate: input["activate"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 409],
        empty: false
      }, requestOptions).then((value) => value.data),
      update: (input, requestOptions) => request({
        method: "PATCH",
        path: `/api/credential/${encodeURIComponent(input.credentialID)}`,
        body: { label: input["label"] },
        successStatus: 204,
        declaredStatuses: [400, 401],
        empty: true
      }, requestOptions),
      activate: (input, requestOptions) => request({
        method: "POST",
        path: `/api/credential/${encodeURIComponent(input.credentialID)}/activate`,
        successStatus: 204,
        declaredStatuses: [400, 401],
        empty: true
      }, requestOptions),
      remove: (input, requestOptions) => request({
        method: "DELETE",
        path: `/api/credential/${encodeURIComponent(input.credentialID)}`,
        successStatus: 204,
        declaredStatuses: [400, 401],
        empty: true
      }, requestOptions)
    },
    project: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/project`,
        query: { archived: input?.["archived"] },
        successStatus: 200,
        declaredStatuses: [400, 401],
        empty: false
      }, requestOptions),
      update: (input, requestOptions) => request({
        method: "PATCH",
        path: `/api/project/${encodeURIComponent(input.projectID)}`,
        body: {
          canonical: input["canonical"],
          name: input["name"],
          icon: input["icon"],
          commands: input["commands"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    form: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/form`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    permission: {
      request: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/permission/request`,
          query: { location: input?.["location"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions)
      },
      saved: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/permission/saved`,
          query: { projectID: input?.["projectID"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions).then((value) => value.data),
        update: (input, requestOptions) => request({
          method: "PATCH",
          path: `/api/permission/saved/${encodeURIComponent(input.id)}`,
          body: { action: input["action"], resource: input["resource"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404, 409],
          empty: false
        }, requestOptions).then((value) => value.data),
        remove: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/permission/saved/${encodeURIComponent(input.id)}`,
          successStatus: 204,
          declaredStatuses: [400, 401],
          empty: true
        }, requestOptions)
      },
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/permission`,
        body: {
          id: input["id"],
          action: input["action"],
          resources: input["resources"],
          save: input["save"],
          metadata: input["metadata"],
          source: input["source"],
          agent: input["agent"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/permission`,
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/permission/${encodeURIComponent(input.requestID)}`,
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions).then((value) => value.data),
      reply: (input, requestOptions) => request({
        method: "POST",
        path: `/api/session/${encodeURIComponent(input.sessionID)}/permission/${encodeURIComponent(input.requestID)}/reply`,
        body: { decision: input["decision"], message: input["message"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions)
    },
    file: {
      read: (input, requestOptions) => request({
        method: "GET",
        path: `/api/fs/read/${encodePath(input.path)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false,
        binary: true
      }, requestOptions),
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/fs/list`,
        query: { location: input?.["location"], path: input?.["path"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      find: (input, requestOptions) => request({
        method: "GET",
        path: `/api/fs/find`,
        query: { location: input["location"], query: input["query"], type: input["type"], limit: input["limit"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    command: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/command`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    skill: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/skill`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    rpc: {
      call: (input, requestOptions) => request({
        method: "POST",
        path: `/api/rpc/${encodeURIComponent(input.rpcID)}/${encodeURIComponent(input.method)}`,
        query: { location: input["location"] },
        body: { input: input["input"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 500],
        empty: false
      }, requestOptions)
    },
    event: {
      subscribe: (input, requestOptions) => sse({
        method: "GET",
        path: `/api/event`,
        query: { types: input?.["types"] },
        successStatus: 200,
        declaredStatuses: [400, 401],
        empty: false
      }, requestOptions)
    },
    pty: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/pty`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/pty`,
        query: { location: input?.["location"] },
        body: {
          command: input?.["command"],
          args: input?.["args"],
          cwd: input?.["cwd"],
          title: input?.["title"],
          env: input?.["env"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/pty/${encodeURIComponent(input.ptyID)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      update: (input, requestOptions) => request({
        method: "PUT",
        path: `/api/pty/${encodeURIComponent(input.ptyID)}`,
        query: { location: input["location"] },
        body: { title: input["title"], size: input["size"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      remove: (input, requestOptions) => request({
        method: "DELETE",
        path: `/api/pty/${encodeURIComponent(input.ptyID)}`,
        query: { location: input["location"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      connect: {
        token: (input, requestOptions) => request({
          method: "POST",
          path: `/api/pty/${encodeURIComponent(input.ptyID)}/connect-token`,
          query: { location: input["location"] },
          headers: { "x-opencode-ticket": input["x-opencode-ticket"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 403, 404],
          empty: false
        }, requestOptions)
      }
    },
    shell: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/shell`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/shell`,
        query: { location: input["location"] },
        body: {
          command: input["command"],
          cwd: input["cwd"],
          timeout: input["timeout"],
          metadata: input["metadata"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/shell/${encodeURIComponent(input.id)}`,
        query: { location: input["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      output: (input, requestOptions) => request({
        method: "GET",
        path: `/api/shell/${encodeURIComponent(input.id)}/output`,
        query: { location: input["location"], cursor: input["cursor"], limit: input["limit"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      remove: (input, requestOptions) => request({
        method: "DELETE",
        path: `/api/shell/${encodeURIComponent(input.id)}`,
        query: { location: input["location"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions)
    },
    reference: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/reference`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    },
    worktree: {
      list: (input, requestOptions) => request({
        method: "GET",
        path: `/api/worktree`,
        query: { projectID: input["projectID"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      create: (input, requestOptions) => request({
        method: "POST",
        path: `/api/worktree`,
        body: {
          projectID: input["projectID"],
          from: input["from"],
          branch: input["branch"],
          directory: input["directory"],
          name: input["name"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      remove: (input, requestOptions) => request({
        method: "DELETE",
        path: `/api/worktree`,
        body: { projectID: input["projectID"], directory: input["directory"], force: input["force"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions),
      refresh: (input, requestOptions) => request({
        method: "POST",
        path: `/api/worktree/refresh`,
        body: { projectID: input["projectID"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404],
        empty: true
      }, requestOptions)
    },
    vcs: {
      init: (input, requestOptions) => request({
        method: "POST",
        path: `/api/vcs/init`,
        query: { location: input?.["location"], provider: input?.["provider"] },
        successStatus: 204,
        declaredStatuses: [400, 401, 404, 409, 501, 503],
        empty: true
      }, requestOptions),
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/vcs`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      base: (input, requestOptions) => request({
        method: "GET",
        path: `/api/vcs/base`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions),
      status: (input, requestOptions) => request({
        method: "GET",
        path: `/api/vcs/status`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      branch: {
        list: (input, requestOptions) => request({
          method: "GET",
          path: `/api/vcs/branch`,
          query: { location: input?.["location"], search: input?.["search"], limit: input?.["limit"] },
          successStatus: 200,
          declaredStatuses: [400, 401, 404],
          empty: false
        }, requestOptions)
      },
      diff: (input, requestOptions) => request({
        method: "GET",
        path: `/api/vcs/diff`,
        query: {
          location: input["location"],
          mode: input["mode"],
          base: input["base"],
          context: input["context"],
          untracked: input["untracked"]
        },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions)
    },
    debug: {
      heapDump: (input, requestOptions) => request({
        method: "POST",
        path: `/api/debug/heap-dump`,
        query: { directory: input?.["directory"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 500],
        empty: false
      }, requestOptions),
      location: {
        list: (requestOptions) => request({
          method: "GET",
          path: `/api/debug/location`,
          successStatus: 200,
          declaredStatuses: [400, 401],
          empty: false
        }, requestOptions),
        evict: (input, requestOptions) => request({
          method: "DELETE",
          path: `/api/debug/location`,
          query: { location: input?.["location"] },
          successStatus: 204,
          declaredStatuses: [400, 401],
          empty: true
        }, requestOptions)
      }
    },
    websearch: {
      providers: (input, requestOptions) => request({
        method: "GET",
        path: `/api/websearch/provider`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions),
      query: (input, requestOptions) => request({
        method: "POST",
        path: `/api/websearch`,
        query: { location: input["location"] },
        body: { query: input["query"], providerID: input["providerID"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404, 503],
        empty: false
      }, requestOptions)
    },
    config: {
      get: (input, requestOptions) => request({
        method: "GET",
        path: `/api/config`,
        query: { location: input?.["location"] },
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions),
      shells: (requestOptions) => request({
        method: "GET",
        path: `/api/config/shell`,
        successStatus: 200,
        declaredStatuses: [400, 401, 404],
        empty: false
      }, requestOptions)
    }
  };
  return {
    ...client,
    session: {
      ...client.session,
      stats: client.experimental.session.stats,
      import: client.experimental.session.import,
      export: client.experimental.session.export,
      skill: client.experimental.session.skill,
      wait: client.experimental.session.wait,
      instructions: {
        entry: {
          list: client.experimental.session.instructions.entry.list,
          put: client.experimental.session.instructions.entry.put,
          remove: client.experimental.session.instructions.entry.remove
        }
      },
      log: client.experimental.session.log
    },
    generate: {
      text: client.experimental.generate.text,
      image: client.experimental.generate.image,
      decisions: client.experimental.generate.decisions
    },
    voice: {
      models: client.experimental.voice.models,
      session: client.experimental.voice.session
    },
    integration: {
      ...client.integration,
      wellknown: {
        add: client.experimental.integration.wellknown.add
      }
    },
    mcp: {
      ...client.mcp,
      add: client.experimental.mcp.add,
      remove: client.experimental.mcp.remove,
      connect: client.experimental.mcp.connect,
      disconnect: client.experimental.mcp.disconnect,
      client: {
        token: client.experimental.mcp.client.token
      }
    },
    file: {
      ...client.file,
      write: client.experimental.file.write,
      watch: client.experimental.file.watch,
      unwatch: client.experimental.file.unwatch
    },
    migration: {
      v1: {
        status: client.experimental.migration.v1.status
      }
    },
    usage: {
      limits: client.experimental.usage.limits
    },
    config: {
      ...client.config,
      update: client.experimental.config.update
    }
  };
}
function encodePath(value) {
  return value.split("/").map(encodeURIComponent).join("/");
}
function appendQuery(params, key, value) {
  if (value === void 0)
    return;
  if (value === null) {
    params.append(key, "null");
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value)
      appendQuery(params, key, item);
    return;
  }
  if (typeof value === "object") {
    for (const [child, item] of Object.entries(value))
      appendQuery(params, `${key}[${child}]`, item);
    return;
  }
  params.append(key, String(value));
}
async function json(response) {
  if (!isContentType(response, "application/json") && !response.headers.get("content-type")?.includes("+json")) {
    try {
      await response.body?.cancel();
    } catch {
    }
    throw new ClientError3("UnsupportedContentType", { detail: response.headers.get("content-type") });
  }
  let text;
  try {
    text = await response.text();
  } catch (cause) {
    throw new ClientError3("Transport", { cause });
  }
  if (text === "")
    throw new ClientError3("MalformedResponse");
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new ClientError3("MalformedResponse", { cause });
  }
}
function declared(body) {
  const error = Object.assign(new Error(body.message ?? body.data?.message), body);
  if (body._tag)
    error.name = body._tag;
  return error;
}
function isContentType(response, expected) {
  return response.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase() === expected;
}
var exports_client4, maxSseEventBytes;
var init_contract_qdgaygb4 = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-qdgaygb4.js"() {
    init_contract_nwcpakzx();
    init_contract_9rqn6x4v();
    exports_client4 = {};
    __export2(exports_client4, {
      make: () => make6
    });
    maxSseEventBytes = 16 * 1024 * 1024;
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-sdjh9vmn.js
var isInvalidRequestError2, isUnauthorizedError2, isLocationNotFoundError2, isServiceUnavailableError2, isAgentNotFoundError2, isPluginNotFoundError2, isInvalidCursorError2, isSessionNotFoundError2, isMessageNotFoundError2, isConflictError2, isCommandNotFoundError2, isCommandExecutionError2, isSessionBusyError2, isUnknownError2, isFormNotFoundError2, isFormInvalidAnswerError2, isFormAlreadySettledError2, isSkillNotFoundError2, isInstructionEntryValueTooLargeError2, isProviderNotFoundError2, isModelNotFoundError2, isUnsupportedModelError2, isProviderRequestError2, isIntegrationNotFoundError2, isIntegrationAttemptNotFoundError2, isIntegrationMethodNotFoundError2, isMcpServerNotFoundError2, isForbiddenError2, isProjectNotFoundError2, isPermissionSavedNotFoundError2, isPermissionNotFoundError2, isFileNotFoundError2, isRpcError2, isRpcInternalError2, isPtyNotFoundError2, isPtyFeatureUnsupportedError2, isScheduleNotFoundError2, isArtifactNotFoundError2, isShellNotFoundError2, isWorktreeError2, isVcsInitNotSupportedError2;
var init_contract_sdjh9vmn = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-sdjh9vmn.js"() {
    isInvalidRequestError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "InvalidRequestError";
    isUnauthorizedError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnauthorizedError";
    isLocationNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "LocationNotFoundError";
    isServiceUnavailableError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ServiceUnavailableError";
    isAgentNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "AgentNotFoundError";
    isPluginNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PluginNotFoundError";
    isInvalidCursorError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "InvalidCursorError";
    isSessionNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SessionNotFoundError";
    isMessageNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "MessageNotFoundError";
    isConflictError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ConflictError";
    isCommandNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "CommandNotFoundError";
    isCommandExecutionError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "CommandExecutionError";
    isSessionBusyError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SessionBusyError";
    isUnknownError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnknownError";
    isFormNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormNotFoundError";
    isFormInvalidAnswerError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormInvalidAnswerError";
    isFormAlreadySettledError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormAlreadySettledError";
    isSkillNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SkillNotFoundError";
    isInstructionEntryValueTooLargeError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "InstructionEntryValueTooLargeError";
    isProviderNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProviderNotFoundError";
    isModelNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ModelNotFoundError";
    isUnsupportedModelError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnsupportedModelError";
    isProviderRequestError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProviderRequestError";
    isIntegrationNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationNotFoundError";
    isIntegrationAttemptNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationAttemptNotFoundError";
    isIntegrationMethodNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationMethodNotFoundError";
    isMcpServerNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "McpServerNotFoundError";
    isForbiddenError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ForbiddenError";
    isProjectNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProjectNotFoundError";
    isPermissionSavedNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PermissionSavedNotFoundError";
    isPermissionNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PermissionNotFoundError";
    isFileNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FileNotFoundError";
    isRpcError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "RpcError";
    isRpcInternalError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "RpcInternalError";
    isPtyNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PtyNotFoundError";
    isPtyFeatureUnsupportedError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PtyFeatureUnsupportedError";
    isScheduleNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ScheduleNotFoundError";
    isArtifactNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ArtifactNotFoundError";
    isShellNotFoundError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ShellNotFoundError";
    isWorktreeError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "WorktreeError";
    isVcsInitNotSupportedError2 = (value) => typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "VcsInitNotSupportedError";
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-xqwq6bgr.js
function makeRpc2(raw, events) {
  return (definition) => {
    const subscribe = (name, options) => {
      if (!Object.hasOwn(definition.events, name))
        throw new Error(`Unknown RPC event: ${definition.id}.${name}`);
      const type = eventType(definition, name);
      return {
        [Symbol.asyncIterator]() {
          const controller = new AbortController();
          const signal2 = options?.signal ? AbortSignal.any([controller.signal, options.signal]) : controller.signal;
          const iterator = async function* () {
            try {
              for await (const published of events.subscribe({ signal: signal2 })) {
                if (signal2.aborted)
                  return;
                if (published.type !== type)
                  continue;
                yield published;
              }
            } catch (error) {
              if (!signal2.aborted)
                throw error;
            } finally {
              controller.abort();
            }
          }();
          return {
            next: () => iterator.next(),
            return: () => {
              controller.abort();
              return iterator.return();
            }
          };
        }
      };
    };
    return Object.assign(Object.fromEntries(Object.keys(definition.methods).map((name) => [
      name,
      async (input, options) => {
        try {
          const result = await raw.rpc.call({
            rpcID: definition.id,
            method: name,
            input,
            location: options?.location
          }, { signal: options?.signal, headers: options?.headers });
          return result.output;
        } catch (error) {
          if (!isRpcError2(error) && !isRpcInternalError2(error))
            throw error;
          throw error.data === void 0 ? { type: error.type, message: error.message } : { type: error.type, message: error.message, data: error.data };
        }
      }
    ])), {
      events: {
        subscribe,
        on: (name, handler, options) => {
          const controller = new AbortController();
          const signal2 = options?.signal ? AbortSignal.any([controller.signal, options.signal]) : controller.signal;
          const source = subscribe(name, { signal: signal2 });
          (async () => {
            for await (const event of source)
              await handler(event);
          })().catch((error) => console.error(error));
          return () => controller.abort();
        }
      }
    });
  };
}
function eventType(definition, name) {
  return `rpc.${definition.id}.${name}`;
}
var init_contract_xqwq6bgr = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-xqwq6bgr.js"() {
    init_contract_sdjh9vmn();
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-b5ykzypt.js
function make5(options) {
  const raw = make6(options);
  const events = make7((signal2, onActivity) => raw.event.subscribe(void 0, { signal: signal2, onActivity }));
  return {
    ...raw,
    rpc: Object.assign(makeRpc2(raw, events), raw.rpc),
    event: events
  };
}
var exports_client3;
var init_contract_b5ykzypt = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-b5ykzypt.js"() {
    init_contract_gecjxyvt();
    init_contract_qdgaygb4();
    init_contract_xqwq6bgr();
    init_contract_9rqn6x4v();
    exports_client3 = {};
    __export2(exports_client3, {
      OpenCode: () => exports_client3,
      make: () => make5
    });
  }
});

// ../../node_modules/@opencode/client/dist/chunks/contract-mwrzahmf.js
function mediaHashFromUri2(uri) {
  if (!uri)
    return;
  return MEDIA_REF.exec(uri)?.[1];
}
function withMediaRefs2(api) {
  return {
    ...api,
    message: {
      ...api.message,
      list: (input, options) => api.message.list(input, mediaRefOptions(options))
    },
    session: {
      ...api.session,
      message: {
        ...api.session.message,
        get: (input, options) => api.session.message.get(input, mediaRefOptions(options))
      },
      inbox: {
        ...api.session.inbox,
        list: (input, options) => api.session.inbox.list(input, mediaRefOptions(options))
      }
    }
  };
}
function mediaRefOptions(options) {
  if (options?.mediaRefs === false)
    return options;
  const headers = new Headers(options?.headers);
  headers.set(CAPABILITIES_HEADER, MEDIA_URI_CAPABILITY);
  return { ...options, headers };
}
var MEDIA_URI_CAPABILITY, CAPABILITIES_HEADER, MEDIA_REF;
var init_contract_mwrzahmf = __esm({
  "../../node_modules/@opencode/client/dist/chunks/contract-mwrzahmf.js"() {
    MEDIA_URI_CAPABILITY = "experimental-media-uri";
    CAPABILITIES_HEADER = "X-OpenCode-Capabilities";
    MEDIA_REF = /^media:([0-9a-f]{64})$/;
  }
});

// ../../node_modules/@opencode/client/dist/promise/index.js
var promise_exports = {};
__export(promise_exports, {
  ClientError: () => ClientError3,
  OpenCode: () => exports_client3,
  isAgentNotFoundError: () => isAgentNotFoundError2,
  isArtifactNotFoundError: () => isArtifactNotFoundError2,
  isCommandExecutionError: () => isCommandExecutionError2,
  isCommandNotFoundError: () => isCommandNotFoundError2,
  isConflictError: () => isConflictError2,
  isFileNotFoundError: () => isFileNotFoundError2,
  isForbiddenError: () => isForbiddenError2,
  isFormAlreadySettledError: () => isFormAlreadySettledError2,
  isFormInvalidAnswerError: () => isFormInvalidAnswerError2,
  isFormNotFoundError: () => isFormNotFoundError2,
  isInstructionEntryValueTooLargeError: () => isInstructionEntryValueTooLargeError2,
  isIntegrationAttemptNotFoundError: () => isIntegrationAttemptNotFoundError2,
  isIntegrationMethodNotFoundError: () => isIntegrationMethodNotFoundError2,
  isIntegrationNotFoundError: () => isIntegrationNotFoundError2,
  isInvalidCursorError: () => isInvalidCursorError2,
  isInvalidRequestError: () => isInvalidRequestError2,
  isLocationNotFoundError: () => isLocationNotFoundError2,
  isMcpServerNotFoundError: () => isMcpServerNotFoundError2,
  isMessageNotFoundError: () => isMessageNotFoundError2,
  isModelNotFoundError: () => isModelNotFoundError2,
  isPermissionNotFoundError: () => isPermissionNotFoundError2,
  isPermissionSavedNotFoundError: () => isPermissionSavedNotFoundError2,
  isPluginNotFoundError: () => isPluginNotFoundError2,
  isProjectNotFoundError: () => isProjectNotFoundError2,
  isProviderNotFoundError: () => isProviderNotFoundError2,
  isProviderRequestError: () => isProviderRequestError2,
  isPtyFeatureUnsupportedError: () => isPtyFeatureUnsupportedError2,
  isPtyNotFoundError: () => isPtyNotFoundError2,
  isRpcError: () => isRpcError2,
  isRpcInternalError: () => isRpcInternalError2,
  isScheduleNotFoundError: () => isScheduleNotFoundError2,
  isServiceUnavailableError: () => isServiceUnavailableError2,
  isSessionBusyError: () => isSessionBusyError2,
  isSessionNotFoundError: () => isSessionNotFoundError2,
  isShellNotFoundError: () => isShellNotFoundError2,
  isSkillNotFoundError: () => isSkillNotFoundError2,
  isUnauthorizedError: () => isUnauthorizedError2,
  isUnknownError: () => isUnknownError2,
  isUnsupportedModelError: () => isUnsupportedModelError2,
  isVcsInitNotSupportedError: () => isVcsInitNotSupportedError2,
  isWorktreeError: () => isWorktreeError2,
  mediaHashFromUri: () => mediaHashFromUri2,
  withMediaRefs: () => withMediaRefs2
});
var init_promise = __esm({
  "../../node_modules/@opencode/client/dist/promise/index.js"() {
    init_contract_b5ykzypt();
    init_contract_qdgaygb4();
    init_contract_nwcpakzx();
    init_contract_gecjxyvt();
    init_contract_mwrzahmf();
    init_contract_xqwq6bgr();
    init_contract_sdjh9vmn();
  }
});

// src/extension.ts
import * as vscode9 from "vscode";
import * as fs8 from "fs";
import * as path10 from "path";

// src/opencodeClient.ts
init_promise();

// ../../node_modules/@opencode/client/dist/chunks/contract-ve4aws36.js
import { spawn } from "node:child_process";
var stderrLimit = 8 * 1024;
function spawnServiceContender2(command, args, env4) {
  const child = spawn(command, args, {
    detached: true,
    windowsHide: true,
    stdio: ["ignore", "ignore", "pipe"],
    env: { ...process.env, ...env4 }
  });
  let error;
  let closed = false;
  let stderr = Buffer.alloc(0);
  const onStderr = (chunk) => {
    const tail = chunk.subarray(-stderrLimit);
    stderr = tail.length === stderrLimit ? Buffer.from(tail) : Buffer.concat([stderr.subarray(-(stderrLimit - tail.length)), tail]);
  };
  child.stderr?.on("data", onStderr);
  if (child.stderr !== null && "unref" in child.stderr && typeof child.stderr.unref === "function")
    child.stderr.unref();
  child.once("error", (cause) => {
    error = new Error("Failed to start server", { cause });
  });
  child.once("close", () => {
    closed = true;
  });
  child.unref();
  return {
    child,
    error: () => error,
    closed: () => closed,
    stderr: () => stderr.toString("utf8").trim(),
    release: () => {
      child.stderr?.off("data", onStderr);
      child.stderr?.resume();
      stderr = Buffer.alloc(0);
    }
  };
}
function contenderPool2(timing) {
  const contenders = /* @__PURE__ */ new Set();
  let failure;
  let spawnDelay = timing.spawnDelay;
  let lastSpawn = 0;
  return {
    failure: () => failure,
    serviceAnswered() {
      spawnDelay = timing.spawnDelay;
    },
    evict(pid) {
      for (const item of contenders) {
        if (item.child.pid === pid || contenderFinished2(item)) {
          item.release();
          contenders.delete(item);
        }
      }
      failure = void 0;
      lastSpawn = 0;
    },
    recruitNow() {
      lastSpawn = Date.now() - spawnDelay;
    },
    reap() {
      const finished = [...contenders].filter(contenderFinished2);
      failure ??= finished.map(contenderFailure).find((error) => error !== void 0);
      if (finished.some((item) => item.child.exitCode === 0))
        spawnDelay = Math.min(spawnDelay * 2, timing.maxSpawnDelay);
      finished.forEach((item) => contenders.delete(item));
      return contenders.size === 0 ? failure : void 0;
    },
    shouldRecruit(registered2) {
      if (lastSpawn === 0 && registered2)
        lastSpawn = Date.now();
      return failure === void 0 && contenders.size < 2 && Date.now() - lastSpawn >= spawnDelay;
    },
    add(contender) {
      contenders.add(contender);
      lastSpawn = Date.now();
    },
    releaseAll() {
      contenders.forEach((contender) => contender.release());
    }
  };
}
function contenderFailure(contender) {
  const error = contender.error();
  if (error !== void 0)
    return error;
  if (contender.child.exitCode !== null && contender.child.exitCode !== 0)
    return startupError(`Server process exited with code ${contender.child.exitCode}`, contender.stderr());
  if (contender.child.signalCode !== null)
    return startupError(`Server process terminated by ${contender.child.signalCode}`, contender.stderr());
  return;
}
function contenderFinished2(contender) {
  return contender.error() !== void 0 || contender.closed();
}
function startupError(message, stderr) {
  return new Error(stderr ? `${message}
${stderr}` : message);
}

// ../../node_modules/@opencode/client/dist/chunks/contract-xgnj2w4v.js
var timings = /* @__PURE__ */ new WeakMap();
var defaultEnsureTiming2 = {
  pollInterval: 25,
  requestTimeout: 2e3,
  spawnDelay: 5e3,
  maxSpawnDelay: 3e4,
  promiseTimeout: 12e4,
  stopPollInterval: 50,
  stopPollAttempts: 100
};
function ensureTiming2(options) {
  return timings.get(options) ?? defaultEnsureTiming2;
}

// ../../node_modules/@opencode/client/dist/chunks/contract-sxt88q69.js
function matchesVersion2(version, options) {
  if (options.version === void 0)
    return true;
  if (version === void 0)
    return false;
  if (typeof options.version === "function")
    return options.version(version);
  return version === options.version;
}

// ../../node_modules/@opencode/client/dist/chunks/contract-8ye1ye6f.js
import { homedir } from "node:os";
import { join } from "node:path";
function decide2(service, options) {
  if (!matchesVersion2(service.version, options))
    return { _tag: "replace", pty: service.state === "ready" ? "handoff" : "clear" };
  if (!service.compatible)
    return fail("Background service uses an incompatible health protocol. Update this client or explicitly restart the service.");
  if (service.state === "ready")
    return { _tag: "reuse" };
  if (service.state === "failed")
    return fail("Background service failed to start");
  return { _tag: "wait" };
}
function fail(message) {
  return { _tag: "fail", error: new Error(message) };
}
function fallback2() {
  return join(process.env["XDG_STATE_HOME"] ?? join(homedir(), ".local", "state"), "opencode", "service.json");
}
function same2(left, right) {
  return left.id === right.id && left.version === right.version && left.url === right.url && left.pid === right.pid;
}
async function probeResult2(info, timeout = defaultEnsureTiming2.requestTimeout) {
  const endpoint = {
    url: info.url,
    auth: info.password === void 0 ? void 0 : { type: "basic", username: "opencode", password: info.password }
  };
  const signal2 = AbortSignal.timeout(timeout);
  const result = await fetch(new URL("/api/info", info.url), { headers: headers2(endpoint), signal: signal2 }).then(async (response2) => ({
    response: response2,
    body: response2.status === 404 ? void 0 : await response2.json()
  })).catch(() => {
    return;
  });
  if (result === void 0)
    return { service: void 0, timedOut: signal2.aborted };
  const response = result.response;
  if (response.status === 404)
    return {
      service: {
        info,
        endpoint,
        version: info.version,
        state: "ready",
        compatible: false
      },
      timedOut: false
    };
  const serverInfo = decodeInfo(result.body);
  if (serverInfo === void 0)
    return { service: void 0, timedOut: false };
  if (serverInfo.pid !== info.pid)
    return { service: void 0, timedOut: false };
  if (info.version !== void 0 && serverInfo.version !== info.version)
    return { service: void 0, timedOut: false };
  return {
    service: {
      info,
      endpoint,
      version: serverInfo.version,
      state: response.ok ? "ready" : response.status === 500 ? "failed" : "waiting",
      compatible: true
    },
    timedOut: false
  };
}
function headers2(endpoint) {
  if (endpoint.auth === void 0)
    return;
  return {
    authorization: "Basic " + Buffer.from(endpoint.auth.username + ":" + endpoint.auth.password).toString("base64")
  };
}
function decodeInfo(input) {
  if (typeof input !== "object" || input === null)
    return;
  if (!("version" in input) || typeof input.version !== "string")
    return;
  if (!("pid" in input) || typeof input.pid !== "number" || !Number.isInteger(input.pid) || input.pid < 0)
    return;
  return { version: input.version, pid: input.pid };
}

// ../../node_modules/@opencode/client/dist/chunks/contract-ec62es4n.js
init_contract_9rqn6x4v();
import { readFile, rename, rm, writeFile } from "node:fs/promises";
var exports_pty_handoff = {};
__export2(exports_pty_handoff, {
  PtyHandoff: () => exports_pty_handoff,
  clear: () => clear2,
  complete: () => complete2,
  environment: () => environment2,
  prepare: () => prepare2
});
async function prepare2(file, info, timeout) {
  const existing = await read(file);
  if (existing !== void 0 && existing.expiresAt > Date.now() && same(existing.source, info))
    return;
  const { OpenCode } = await Promise.resolve().then(() => (init_promise(), promise_exports));
  const client = OpenCode.make({
    baseUrl: info.url,
    headers: headers2({
      url: info.url,
      auth: info.password === void 0 ? void 0 : { type: "basic", username: "opencode", password: info.password }
    })
  });
  const handoff = await client.experimental.persistentPty.handoff({ signal: AbortSignal.timeout(timeout) }).then(parse).catch(async (cause) => {
    const concurrent = await read(file);
    if (concurrent !== void 0 && concurrent.expiresAt > Date.now() && same(concurrent.source, info))
      return;
    console.warn("Background service cannot hand off persistent terminals; shutting them down before replacement", cause);
    await client.experimental.persistentPty.shutdown({ signal: AbortSignal.timeout(timeout) }).catch(() => {
    });
    return null;
  });
  if (handoff === void 0)
    return;
  await publish(file, info, handoff).catch((cause) => console.warn("Failed to publish persistent terminal handoff", cause));
}
function parse(body) {
  if (typeof body !== "object" || body === null || !("handoff" in body))
    throw new Error("Invalid persistent terminal handoff response");
  if (body.handoff === null)
    return null;
  if (!isHandoff(body.handoff) || body.handoff.expiresAt <= Date.now())
    throw new Error("Invalid or expired persistent terminal handoff");
  return body.handoff;
}
async function publish(file, info, handoff) {
  const temporary = `${file}.pty-handoff.${crypto.randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify({
    source: { id: info.id, pid: info.pid, url: info.url },
    handoff,
    expiresAt: handoff?.expiresAt ?? Date.now() + 3e4
  }), { mode: 384, flag: "wx" });
  await rename(temporary, file + ".pty-handoff").finally(() => rm(temporary, { force: true }));
}
async function environment2(file, env4) {
  const record2 = await read(file);
  const current = await readFile(file, "utf8").then((text) => JSON.parse(text)).catch(() => {
    return;
  });
  const handoff = record2 !== void 0 && record2.expiresAt > Date.now() && (current === void 0 || same(record2.source, current)) ? record2.handoff : void 0;
  return { ...env4, OPENCODE_PTY_HANDOFF: handoff == null ? void 0 : JSON.stringify(handoff) };
}
async function complete2(file, info) {
  const record2 = await read(file);
  if (record2 !== void 0 && !same(record2.source, info))
    await clear2(file);
}
async function clear2(file) {
  await rm(file + ".pty-handoff", { force: true });
}
async function read(file) {
  const value = await readFile(file + ".pty-handoff", "utf8").then((text) => JSON.parse(text)).catch(() => {
    return;
  });
  if (typeof value !== "object" || value === null || !("source" in value) || !("handoff" in value))
    return;
  if (typeof value.source !== "object" || value.source === null)
    return;
  if (!("pid" in value.source) || typeof value.source.pid !== "number")
    return;
  if (!("url" in value.source) || typeof value.source.url !== "string")
    return;
  if ("id" in value.source && typeof value.source.id !== "string")
    return;
  if (value.handoff !== null && !isHandoff(value.handoff))
    return;
  if (!("expiresAt" in value) || typeof value.expiresAt !== "number" || !Number.isFinite(value.expiresAt))
    return;
  return {
    source: {
      id: "id" in value.source && typeof value.source.id === "string" ? value.source.id : void 0,
      pid: value.source.pid,
      url: value.source.url
    },
    handoff: value.handoff,
    expiresAt: value.expiresAt
  };
}
function same(left, right) {
  return left.id === right.id && left.pid === right.pid && left.url === right.url;
}
function isHandoff(value) {
  return typeof value === "object" && value !== null && "directory" in value && typeof value.directory === "string" && "instanceID" in value && typeof value.instanceID === "string" && "ticket" in value && typeof value.ticket === "string" && "expiresAt" in value && typeof value.expiresAt === "number" && Number.isFinite(value.expiresAt);
}

// ../../node_modules/@opencode/client/dist/promise/service.js
import { readFile as readFile2, rm as rm2 } from "node:fs/promises";
async function discover(options = {}) {
  const found = (await registered(options.file)).service;
  if (found?.state !== "ready")
    return;
  if (!found.compatible)
    return;
  if (!matchesVersion2(found.version, options))
    return;
  return found.endpoint;
}
async function ensure(options = {}) {
  const timing = ensureTiming2(options);
  const deadline = Date.now() + timing.promiseTimeout;
  const pool = contenderPool2(timing);
  let timeouts;
  let announced = false;
  const announce = (reason, previousVersion) => {
    if (announced)
      return;
    announced = true;
    options.onStart?.(reason, previousVersion);
  };
  const spawnContender = async () => {
    const [command, ...args] = options.command ?? ["opencode", "serve", "--service"];
    if (command === void 0)
      throw new Error("Missing service command");
    try {
      return spawnServiceContender2(command, args, await environment2(options.file ?? fallback2(), options.env));
    } catch (cause) {
      throw new Error("Failed to start server", { cause });
    }
  };
  try {
    while (true) {
      if (Date.now() >= deadline)
        throw pool.failure() ?? new Error("Timed out waiting for the background service to start");
      const registration = await registered(options.file, timing.requestTimeout);
      if (registration.timedOut && registration.info !== void 0) {
        timeouts = {
          info: registration.info,
          count: timeouts !== void 0 && same2(timeouts.info, registration.info) ? timeouts.count + 1 : 1
        };
        if (timeouts.count >= 3) {
          announce("missing");
          console.warn("Background service is unresponsive; recovery cannot preserve persistent terminals");
          await clear2(options.file ?? fallback2());
          await terminate(registration.info, options, timing);
          pool.evict(registration.info.pid);
          pool.recruitNow();
          timeouts = void 0;
        }
      } else
        timeouts = void 0;
      if (registration.service !== void 0) {
        pool.serviceAnswered();
        const service2 = registration.service;
        const decision = decide2(service2, options);
        if (decision._tag === "fail")
          throw decision.error;
        if (decision._tag === "reuse") {
          await complete2(options.file ?? fallback2(), service2.info);
          return service2.endpoint;
        }
        if (decision._tag === "replace") {
          announce("version-mismatch", service2.version);
          if (service2.state !== "ready")
            console.warn("Background service is not ready; replacement cannot preserve persistent terminals");
          await stop({ file: options.file, pty: decision.pty }).catch(() => {
            return;
          });
          pool.evict(service2.info.pid);
        }
      } else {
        const failed = pool.reap();
        if (failed !== void 0)
          throw failed;
        if (pool.shouldRecruit(registration.info !== void 0)) {
          announce("missing");
          pool.add(await spawnContender());
        }
      }
      await delay(timing.pollInterval);
    }
  } finally {
    pool.releaseAll();
  }
}
async function stop(options = {}) {
  const info = await read2(options.file);
  await (options.pty === "handoff" && info !== void 0 ? prepare2(options.file ?? fallback2(), info, defaultEnsureTiming2.requestTimeout) : clear2(options.file ?? fallback2())).catch((cause) => console.warn("Failed to prepare persistent terminals for replacement", cause));
  if (info !== void 0)
    await terminate(info, options, ensureTiming2(options));
}
async function read2(file) {
  const text = await readFile2(file ?? fallback2(), "utf8").catch(() => {
    return;
  });
  if (text === void 0)
    return;
  try {
    return JSON.parse(text);
  } catch {
    return;
  }
}
async function registered(file, timeout) {
  const info = await read2(file);
  if (info === void 0)
    return { info: void 0, service: void 0, timedOut: false };
  return { info, ...await probeResult2(info, timeout) };
}
function signal(pid, name) {
  try {
    process.kill(pid, name);
  } catch {
  }
}
function stopped(pid) {
  try {
    process.kill(pid, 0);
    return false;
  } catch {
    return true;
  }
}
async function waitUntilStopped(pid, timing) {
  for (let attempt = 0; attempt <= timing.stopPollAttempts; attempt++) {
    if (stopped(pid))
      return true;
    if (attempt < timing.stopPollAttempts)
      await delay(timing.stopPollInterval);
  }
  return false;
}
async function terminate(info, options, timing) {
  const current = await read2(options.file);
  if (current === void 0 || !same2(current, info))
    return;
  signal(info.pid, "SIGTERM");
  if (!await waitUntilStopped(info.pid, timing)) {
    signal(info.pid, "SIGKILL");
    if (!await waitUntilStopped(info.pid, timing))
      throw new Error(`Server process ${info.pid} is still running`);
  }
  const latest = await read2(options.file);
  if (latest === void 0 || !same2(latest, info))
    return;
  await rm2(options.file ?? fallback2(), { force: true });
}
function delay(milliseconds) {
  return new Promise((resolve5) => setTimeout(resolve5, milliseconds));
}
var Service = { discover, ensure, stop, headers: headers2 };

// src/messagePages.ts
var MAX_MESSAGE_PAGES = 25;
async function collectAllPages(fetchPage, maxPages = MAX_MESSAGE_PAGES) {
  const collected = [];
  const seen = /* @__PURE__ */ new Set();
  let cursor;
  for (let page = 0; page < maxPages; page++) {
    const res = await fetchPage(cursor);
    const fresh = res.data.filter((m) => !seen.has(m.id));
    if (fresh.length === 0) {
      break;
    }
    for (const m of fresh) {
      seen.add(m.id);
      collected.push(m);
    }
    const next = res.cursor?.next;
    if (!next) {
      break;
    }
    cursor = next;
  }
  return collected.reverse();
}

// src/opencodeClient.ts
import * as fs from "node:fs";
import * as path from "node:path";
var cachedClient = null;
var cachedEndpoint = null;
function resolveCliBinary() {
  const exe = process.platform === "win32" ? "opencode.exe" : "opencode";
  const candidates = [];
  const appData = process.env["APPDATA"];
  if (appData) {
    candidates.push(path.join(appData, "npm", "node_modules", "@opencode", "cli", "bin", exe));
  }
  const home = process.env["HOME"] || process.env["USERPROFILE"];
  if (home) {
    candidates.push(path.join(home, ".opencode", "bin", exe));
    if (process.platform !== "win32") {
      candidates.push(path.join(home, ".npm-global", "bin", exe));
    }
  }
  if (process.platform === "darwin") {
    candidates.push("/opt/homebrew/bin/opencode", "/usr/local/bin/opencode");
  }
  if (process.platform === "linux") {
    candidates.push("/usr/local/bin/opencode");
  }
  for (const abs of candidates) {
    try {
      if (fs.existsSync(abs)) {
        return abs;
      }
    } catch {
    }
  }
  return "opencode";
}
var CONNECT_TIMEOUT_MS = 15e3;
var ENSURE_TIMEOUT_MS = 12e4;
var CALL_TIMEOUT_MS = 3e4;
var SESSION_LIST_LIMIT = 50;
var ACTIVITY_LIST_LIMIT = 200;
var MESSAGE_LIST_LIMIT = 200;
var FILE_FIND_LIMIT = 15;
var ATTACH_MAX_BYTES = 5e6;
function normalizeDir(dir) {
  return dir.replace(/^[a-z](?=:)/, (c) => c.toUpperCase());
}
function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
async function ensureClient() {
  if (cachedClient && cachedEndpoint) {
    return { client: cachedClient, endpoint: cachedEndpoint };
  }
  const endpoint = await withTimeout(
    Service.ensure({
      version: (v) => v.startsWith("2."),
      command: [resolveCliBinary(), "serve", "--service"]
    }),
    ENSURE_TIMEOUT_MS,
    "Service.ensure"
  );
  const client = exports_client3.make({ baseUrl: endpoint.url, headers: Service.headers(endpoint) });
  cachedClient = client;
  cachedEndpoint = endpoint;
  return { client, endpoint };
}
function isStaleEndpointError(err) {
  if (typeof err !== "object" || err === null) {
    return false;
  }
  const shaped = err;
  if (shaped.reason === "Transport") {
    return true;
  }
  const message = typeof shaped.message === "string" ? shaped.message : "";
  return message.startsWith("Transport:") || message.endsWith("fetch failed");
}
var NEVER_SENT_CODES = /* @__PURE__ */ new Set(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "EHOSTUNREACH", "ENETUNREACH"]);
function neverSent(err) {
  let node = err;
  for (let depth = 0; depth < 6 && node !== void 0 && node !== null; depth++) {
    const code = node.code;
    if (typeof code === "string" && NEVER_SENT_CODES.has(code)) {
      return true;
    }
    node = node.cause;
  }
  return false;
}
async function callClient(label, run2, opts = {}) {
  const { client } = await ensureClient();
  try {
    return await withTimeout(run2(client), CALL_TIMEOUT_MS, label);
  } catch (err) {
    if (!isStaleEndpointError(err)) {
      throw err;
    }
    disposeClient();
    if (opts.mutating === true && !neverSent(err)) {
      throw err;
    }
    const fresh = await ensureClient();
    return withTimeout(run2(fresh.client), CALL_TIMEOUT_MS, label);
  }
}
async function getServerStatus() {
  let endpoint;
  try {
    ({ endpoint } = await ensureClient());
  } catch (err) {
    cachedClient = null;
    cachedEndpoint = null;
    const reason = err instanceof Error ? err.message : String(err);
    return { status: "offline", detail: `OpenCode service unreachable: ${reason}` };
  }
  try {
    const { client } = await ensureClient();
    const info = await withTimeout(client.server.info(), CONNECT_TIMEOUT_MS, "server.info");
    return {
      status: "online",
      detail: `Connected to OpenCode v${info.version} at ${endpoint.url}`,
      version: info.version,
      url: endpoint.url
    };
  } catch (err) {
    if (isStaleEndpointError(err)) {
      disposeClient();
    }
    const reason = err instanceof Error ? err.message : String(err);
    return { status: "offline", detail: `OpenCode service unreachable: ${reason}` };
  }
}
function disposeClient() {
  cachedClient = null;
  cachedEndpoint = null;
}
async function restartService() {
  disposeClient();
  await withTimeout(Service.stop(), CONNECT_TIMEOUT_MS, "Service.stop");
  const { client, endpoint } = await ensureClient();
  const info = await withTimeout(client.server.info(), CONNECT_TIMEOUT_MS, "server.info");
  return { version: info.version, url: endpoint.url };
}
async function listSessions(directory) {
  directory = normalizeDir(directory);
  const res = await callClient(
    "session.list",
    (client) => (
      // `parentID: null` = top-level chats only. Subagent children are sessions
      // too, and without the filter they would fill the list (and its 50-slot
      // limit) with chats nobody opened — they render inside the parent instead.
      client.session.list({ directory, order: "desc", limit: SESSION_LIST_LIMIT, parentID: null })
    )
  );
  return res.data;
}
async function listChildSessions(directory, parentID) {
  directory = normalizeDir(directory);
  const res = await callClient(
    "session.list(children)",
    (client) => client.session.list({ directory, order: "desc", limit: SESSION_LIST_LIMIT, parentID })
  );
  return res.data;
}
async function listWorkspaceSessions(directory) {
  directory = normalizeDir(directory);
  const res = await callClient(
    "session.list(all)",
    (client) => client.session.list({ directory, order: "desc", limit: ACTIVITY_LIST_LIMIT })
  );
  return res.data;
}
async function createSession(directory, title, model) {
  directory = normalizeDir(directory);
  return callClient(
    "session.create",
    (client) => client.session.create(
      model ? { location: { directory }, title: title ?? null, model } : { location: { directory }, title: title ?? null }
    ),
    { mutating: true }
  );
}
async function removeSession(sessionID) {
  await callClient("session.remove", (client) => client.session.remove({ sessionID }), { mutating: true });
}
async function renameSession(sessionID, title) {
  await callClient("session.update", (client) => client.session.update({ sessionID, title }), {
    mutating: true
  });
}
async function listMessages(sessionID, opts = {}) {
  const fetchPage = (cursor) => callClient(
    "message.list",
    (client) => client.message.list(
      // `cursor` must never travel with `order`: the server answers
      // 400 InvalidCursorError and the history load dies on page two.
      // The cursor carries its own order — its payload is base64
      // {"id":"<boundary>","order":"desc","direction":"next"} — so only the
      // first request states it.
      cursor ? { sessionID, limit: MESSAGE_LIST_LIMIT, cursor } : { sessionID, order: "desc", limit: MESSAGE_LIST_LIMIT }
    )
  );
  if (opts.full) {
    return collectAllPages(fetchPage);
  }
  const res = await fetchPage();
  return res.data.reverse();
}
async function firstUserMessage(sessionID) {
  const res = await callClient(
    "message.list(first)",
    (client) => client.message.list({ sessionID, order: "asc", limit: 1, type: "user" })
  );
  return res.data[0];
}
async function sendPrompt(sessionID, text, files) {
  await callClient(
    "session.prompt",
    (client) => client.session.prompt(files && files.length > 0 ? { sessionID, text, files } : { sessionID, text }),
    { mutating: true }
  );
}
async function interruptSession(sessionID) {
  await callClient("session.interrupt", (client) => client.session.interrupt({ sessionID }), {
    mutating: true
  });
}
async function setSessionInstruction(sessionID, key, value) {
  await callClient(
    "session.instructions",
    (client) => value === void 0 ? client.session.instructions.entry.remove({ sessionID, key }) : client.session.instructions.entry.put({ sessionID, key, value }),
    { mutating: true }
  );
}
async function generateText(prompt) {
  const result = await callClient("generate.text", (client) => client.generate.text({ prompt }));
  return result && typeof result.text === "string" ? result.text : "";
}
async function compactSession(sessionID) {
  await callClient("session.compact", (client) => client.session.compact({ sessionID }), {
    mutating: true
  });
}
async function listPermissions(sessionID) {
  return callClient("permission.list", (client) => client.permission.list({ sessionID }));
}
async function replyPermission(sessionID, requestID, decision) {
  await callClient(
    "permission.reply",
    (client) => client.permission.reply({ sessionID, requestID, decision }),
    { mutating: true }
  );
}
async function listForms(sessionID) {
  return callClient("form.list", (client) => client.session.form.list({ sessionID }));
}
async function replyForm(sessionID, formID, answer) {
  await callClient("form.reply", (client) => client.session.form.reply({ sessionID, formID, answer }), {
    mutating: true
  });
}
async function cancelForm(sessionID, formID) {
  await callClient("form.cancel", (client) => client.session.form.cancel({ sessionID, formID }), {
    mutating: true
  });
}
function loc(directory) {
  return directory ? { directory: normalizeDir(directory) } : void 0;
}
async function listIntegrations(directory) {
  const l = loc(directory);
  const res = await callClient(
    "integration.list",
    (client) => client.integration.list(l ? { location: l } : void 0)
  );
  return res.data;
}
async function listCredentials() {
  const entries = await callClient("credential.list", (client) => client.credential.list());
  return entries.map((e) => ({
    id: e.id,
    integrationID: e.integrationID,
    label: e.label,
    active: e.active,
    value: e.value
  }));
}
async function connectKey(input) {
  await callClient(
    "integration.connect.key",
    (client) => client.integration.connect.key({
      integrationID: input.integrationID,
      key: input.key,
      ...input.answer ? { answer: input.answer } : {},
      ...input.label ? { label: input.label } : {},
      ...input.directory ? { location: { directory: normalizeDir(input.directory) } } : {}
    }),
    { mutating: true }
  );
}
async function oauthConnect(input) {
  const res = await callClient(
    "integration.oauth.connect",
    (client) => client.integration.oauth.connect({
      integrationID: input.integrationID,
      methodID: input.methodID,
      ...input.answer ? { answer: input.answer } : {},
      ...input.label ? { label: input.label } : {},
      ...input.directory ? { location: { directory: normalizeDir(input.directory) } } : {}
    }),
    { mutating: true }
  );
  return res.data;
}
async function oauthStatus(integrationID, attemptID, directory) {
  const res = await callClient(
    "integration.oauth.status",
    (client) => client.integration.oauth.status({
      integrationID,
      attemptID,
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    })
  );
  return res.data;
}
async function oauthComplete(integrationID, attemptID, code, directory) {
  await callClient(
    "integration.oauth.complete",
    (client) => client.integration.oauth.complete({
      integrationID,
      attemptID,
      ...code ? { code } : {},
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    }),
    { mutating: true }
  );
}
async function oauthCancel(integrationID, attemptID, directory) {
  await callClient(
    "integration.oauth.cancel",
    (client) => client.integration.oauth.cancel({
      integrationID,
      attemptID,
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    }),
    { mutating: true }
  );
}
async function removeCredential(credentialID) {
  await callClient("credential.remove", (client) => client.credential.remove({ credentialID }), {
    mutating: true
  });
}
async function activateCredential(credentialID) {
  await callClient("credential.activate", (client) => client.credential.activate({ credentialID }), {
    mutating: true
  });
}
async function renameCredential(credentialID, label) {
  await callClient("credential.update", (client) => client.credential.update({ credentialID, label }), {
    mutating: true
  });
}
async function commandConnect(integrationID, methodID, label, directory) {
  const res = await callClient(
    "integration.command.connect",
    (client) => client.integration.command.connect({
      integrationID,
      methodID,
      ...label ? { label } : {},
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    }),
    { mutating: true }
  );
  return res.data;
}
async function commandStatus(integrationID, attemptID, directory) {
  const res = await callClient(
    "integration.command.status",
    (client) => client.integration.command.status({
      integrationID,
      attemptID,
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    })
  );
  return res.data;
}
async function commandCancel(integrationID, attemptID, directory) {
  await callClient(
    "integration.command.cancel",
    (client) => client.integration.command.cancel({
      integrationID,
      attemptID,
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    }),
    { mutating: true }
  );
}
async function wellknownAdd(url, directory) {
  await callClient(
    "integration.wellknown.add",
    (client) => client.integration.wellknown.add({
      url,
      ...directory ? { location: { directory: normalizeDir(directory) } } : {}
    })
  );
}
async function getSessionDiff(sessionID) {
  return callClient("session.diff", (client) => client.session.diff({ sessionID }));
}
async function stageRevert(sessionID, messageID) {
  return callClient(
    "revert.stage",
    (client) => client.session.revert.stage({ sessionID, messageID, files: true }),
    { mutating: true }
  );
}
async function commitRevert(sessionID) {
  await callClient("revert.commit", (client) => client.session.revert.commit({ sessionID }), {
    mutating: true
  });
}
async function getSession(sessionID) {
  return callClient("session.get", (client) => client.session.get({ sessionID }));
}
async function listModels(directory) {
  const l = loc(directory);
  const res = await callClient(
    "model.list",
    (client) => client.model.list(l ? { location: l } : void 0)
  );
  return res.data;
}
async function getDefaultModel(directory) {
  const l = loc(directory);
  const res = await callClient(
    "model.default",
    (client) => client.model.default(l ? { location: l } : void 0)
  );
  return res.data;
}
async function listAgents(directory) {
  const l = loc(directory);
  const res = await callClient(
    "agent.list",
    (client) => client.agent.list(l ? { location: l } : void 0)
  );
  return res.data;
}
async function switchSessionModel(sessionID, providerID, id) {
  await callClient(
    "session.switchModel",
    (client) => client.session.switchModel({ sessionID, model: { providerID, id } }),
    { mutating: true }
  );
}
async function switchSessionAgent(sessionID, agent) {
  await callClient("session.switchAgent", (client) => client.session.switchAgent({ sessionID, agent }), {
    mutating: true
  });
}
async function findFiles(directory, query) {
  directory = normalizeDir(directory);
  const res = await callClient(
    "file.find",
    (client) => client.file.find({ query, limit: FILE_FIND_LIMIT, location: { directory } })
  );
  return res.data;
}
var ATTACH_DIR = ".opencode-gui/attachments";
var ATTACH_MAX_AGE_MS = 30 * 24 * 3600 * 1e3;
var ATTACH_MAX_TOTAL_BYTES = 200 * 1024 * 1024;
async function pruneAttachments(directory, now = Date.now(), opts = {}) {
  const dir = path.join(normalizeDir(directory), ATTACH_DIR);
  let entries;
  try {
    entries = await fs.promises.readdir(dir);
  } catch (err) {
    if (err?.code === "ENOENT") {
      return { deleted: 0, freedBytes: 0 };
    }
    throw err;
  }
  const maxAgeMs = opts.maxAgeMs ?? ATTACH_MAX_AGE_MS;
  const maxTotalBytes = opts.maxTotalBytes ?? ATTACH_MAX_TOTAL_BYTES;
  const files = [];
  for (const name of entries) {
    try {
      const st = await fs.promises.stat(path.join(dir, name));
      if (st.isFile()) {
        files.push({ name, size: st.size, mtime: st.mtimeMs });
      }
    } catch {
    }
  }
  const victims = files.filter((f) => now - f.mtime > maxAgeMs);
  const fresh = files.filter((f) => now - f.mtime <= maxAgeMs).sort((a, b) => a.mtime - b.mtime);
  let total = fresh.reduce((sum, f) => sum + f.size, 0);
  for (const f of fresh) {
    if (total <= maxTotalBytes) {
      break;
    }
    victims.push(f);
    total -= f.size;
  }
  let deleted = 0;
  let freedBytes = 0;
  for (const f of victims) {
    try {
      await fs.promises.unlink(path.join(dir, f.name));
      deleted++;
      freedBytes += f.size;
    } catch {
    }
  }
  return { deleted, freedBytes };
}
function attachmentExt(mime) {
  if (mime === "image/png") {
    return "png";
  }
  if (mime === "image/jpeg") {
    return "jpg";
  }
  if (mime === "image/webp") {
    return "webp";
  }
  if (mime === "image/gif") {
    return "gif";
  }
  if (mime === "image/bmp") {
    return "bmp";
  }
  return "bin";
}
function sniffImageMime(head) {
  if (head[0] === 137 && head[1] === 80 && head[2] === 78 && head[3] === 71) {
    return "image/png";
  }
  if (head[0] === 255 && head[1] === 216 && head[2] === 255) {
    return "image/jpeg";
  }
  if (head[0] === 71 && head[1] === 73 && head[2] === 70) {
    return "image/gif";
  }
  if (head[0] === 82 && head[1] === 73 && head[2] === 70 && head[3] === 70) {
    return "image/webp";
  }
  if (head[0] === 66 && head[1] === 77) {
    return "image/bmp";
  }
  return void 0;
}
async function saveAttachment(directory, base64, mime) {
  directory = normalizeDir(directory);
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > ATTACH_MAX_BYTES) {
    throw new Error("\u041A\u0430\u0440\u0442\u0438\u043D\u043A\u0430 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u0430\u044F (\u0431\u043E\u043B\u044C\u0448\u0435 ~5 \u041C\u0411).");
  }
  let resolved = mime;
  if (!resolved.startsWith("image/")) {
    resolved = sniffImageMime(bytes) ?? "";
  }
  if (!resolved.startsWith("image/")) {
    throw new Error("\u0412 \u0431\u0443\u0444\u0435\u0440\u0435 \u043D\u0435\u0442 \u043A\u0430\u0440\u0442\u0438\u043D\u043A\u0438 \u2014 \u0441\u043A\u043E\u043F\u0438\u0440\u0443\u0439 \u0438\u043C\u0435\u043D\u043D\u043E \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435.");
  }
  const dir = path.join(directory, ATTACH_DIR);
  await fs.promises.mkdir(dir, { recursive: true });
  const name = `clip-${Date.now().toString(36)}-${Math.floor(Math.random() * 65535).toString(16)}.${attachmentExt(resolved)}`;
  const abs = path.join(dir, name);
  await fs.promises.writeFile(abs, bytes);
  return { path: abs, uri: toFileUri(abs), name };
}
function toFileUri(absPath) {
  const forward = absPath.replace(/\\/g, "/");
  const withSlash = forward.startsWith("/") ? forward : `/${forward}`;
  const encoded = withSlash.split("/").map((seg, i) => i === 1 && /^[A-Za-z]:$/.test(seg) ? seg : encodeURIComponent(seg)).join("/");
  return `file://${encoded}`;
}
function sleep(ms) {
  return new Promise((resolve5) => setTimeout(resolve5, ms));
}
function startEventStream(onEvent, onError) {
  let stopped2 = false;
  let failures = 0;
  const loop = async () => {
    while (!stopped2) {
      try {
        const { client } = await ensureClient();
        failures = 0;
        for await (const event of client.event.subscribe()) {
          if (stopped2) {
            break;
          }
          try {
            onEvent(event);
          } catch (err) {
            try {
              onError?.(err, "eventHandler", failures);
            } catch {
            }
          }
        }
      } catch (err) {
        if (isStaleEndpointError(err)) {
          disposeClient();
        }
        failures += 1;
        if (failures === 1 || failures % 10 === 0) {
          try {
            onError?.(err, "eventStream", failures);
          } catch {
          }
        }
      }
      if (stopped2) {
        break;
      }
      if (failures === 0) {
        failures = 1;
      }
      await sleep(Math.min(1e3 * failures, 1e4));
    }
  };
  void loop();
  return () => {
    stopped2 = true;
  };
}

// src/protocol.ts
function tokensToView(t) {
  return {
    input: t.input,
    output: t.output,
    reasoning: t.reasoning,
    cacheRead: t.cache?.read ?? 0,
    cacheWrite: t.cache?.write ?? 0
  };
}
var USER_FILE_SRC_MAX_CHARS = 4e6;
function formToView(f) {
  return {
    id: f.id,
    sessionID: f.sessionID,
    title: f.title,
    fields: f.fields.map((fld) => ({
      key: fld.key,
      type: fld.type,
      title: fld.title,
      description: fld.description,
      required: fld.required,
      placeholder: fld.placeholder,
      default: fld.default,
      options: fld.options,
      custom: fld.custom
    }))
  };
}
function integrationToView(i) {
  return {
    id: i.id,
    name: i.name,
    methods: i.methods.map((m) => ({
      kind: m.type,
      id: m.id,
      label: m.label ?? (m.command ? m.command.join(" ") : void 0) ?? m.names?.join(", "),
      form: m.form?.map((fld) => ({
        key: fld.key,
        type: fld.type,
        title: fld.title,
        description: fld.description,
        required: fld.required,
        placeholder: fld.placeholder,
        default: fld.default,
        options: fld.options,
        custom: fld.custom
      }))
    })),
    connections: i.connections.map((c) => ({
      kind: c.type,
      id: c.id,
      label: c.label,
      method: c.method,
      name: c.name,
      active: c.active
    }))
  };
}
function permissionToView(p) {
  return { id: p.id, sessionID: p.sessionID, action: p.action, resources: p.resources, message: p.message };
}
var DROP_MAX_ITEMS = 50;
function modelToView(m) {
  const free = (m.cost ?? []).every((c) => (c.input ?? 0) === 0 && (c.output ?? 0) === 0);
  return {
    id: m.id,
    providerID: m.providerID,
    name: m.name || m.id,
    free,
    limitContext: m.limit?.context,
    limitInput: m.limit?.input,
    limitOutput: m.limit?.output,
    inputs: m.capabilities?.input ?? [],
    outputs: m.capabilities?.output ?? [],
    parameterCount: declaredParameterCount(m.name),
    compaction: m.settings?.compaction?.type,
    enabled: m.enabled !== false,
    tools: m.capabilities?.tools !== false
  };
}
function declaredParameterCount(name) {
  const match = /(?:^|\s)(\d+(?:\.\d+)?)\s*([bm])(?:\b|$)/i.exec(name);
  return match ? `${match[1]}${match[2].toUpperCase()}` : void 0;
}
function sessionToView(s) {
  const tokens = s.tokens ? s.tokens.input + s.tokens.output : void 0;
  return {
    id: s.id,
    label: s.title ?? s.id.slice(0, 8),
    updated: s.time.updated,
    model: s.model ? `${s.model.providerID}/${s.model.id}` : void 0,
    title: s.title,
    tokensTotal: tokens
  };
}
function summarizeToolInput(input) {
  const pick = (v) => {
    if (typeof v === "string" && v.trim()) {
      return v.trim().replace(/\s+/g, " ").slice(0, 120);
    }
    return void 0;
  };
  for (const key of ["command", "script", "code", "file", "filePath", "path", "pattern", "query", "url", "text"]) {
    const s = pick(input[key]);
    if (s) {
      return s;
    }
  }
  for (const v of Object.values(input)) {
    const s = pick(v);
    if (s) {
      return s;
    }
  }
  try {
    return JSON.stringify(input).slice(0, 120);
  } catch {
    return "";
  }
}
function toolDurationMs(part) {
  const end = part.time.completed ?? part.time.ran;
  if (end === void 0) {
    return void 0;
  }
  const ms = end - part.time.created;
  return ms >= 0 ? ms : void 0;
}
function userFilesToView(files) {
  if (!Array.isArray(files)) {
    return [];
  }
  const views = [];
  for (const f of files) {
    if (!f || typeof f !== "object") {
      continue;
    }
    const name = typeof f.name === "string" && f.name ? f.name : "file";
    const mime = typeof f.mime === "string" ? f.mime : void 0;
    const view = { name, ...mime ? { mime } : {} };
    if (mime?.startsWith("image/") && typeof f.data === "string" && f.data.length <= USER_FILE_SRC_MAX_CHARS) {
      view.src = `data:${mime};base64,${f.data}`;
    }
    const src = f.source;
    if (src && typeof src === "object" && src.type === "uri" && typeof src.uri === "string" && src.uri.startsWith("file://")) {
      view.uri = src.uri;
    }
    views.push(view);
  }
  return views;
}
var PREVIEWABLE_MEDIA_MIME = /^(?:image\/(?:png|jpeg|gif|webp|avif)|video\/(?:mp4|webm|ogg))$/i;
function trustedMediaUrl(uri) {
  if (typeof uri !== "string") {
    return void 0;
  }
  try {
    const url = new URL(uri);
    return url.protocol === "https:" && url.hostname === "media.pollinations.ai" ? uri : void 0;
  } catch {
    return void 0;
  }
}
function toolMediaToView(parts) {
  const media = [];
  for (const part of parts) {
    if (part.type !== "tool" || !part.state || typeof part.state !== "object") {
      continue;
    }
    const content = part.state.content;
    if (!Array.isArray(content)) {
      continue;
    }
    for (const item of content) {
      if (!item || typeof item !== "object") {
        continue;
      }
      const file = item;
      const src = file.type === "file" ? trustedMediaUrl(file.uri) : void 0;
      if (!src || typeof file.mime !== "string" || !PREVIEWABLE_MEDIA_MIME.test(file.mime)) {
        continue;
      }
      media.push({
        name: typeof file.name === "string" && file.name ? file.name : "generated media",
        mime: file.mime,
        src
      });
    }
  }
  return media;
}
function messageToView(msg) {
  if (msg.type === "user") {
    return {
      id: msg.id,
      role: "user",
      text: msg.text,
      time: msg.time.created,
      tools: [],
      reasoning: [],
      files: userFilesToView(msg.files)
    };
  }
  if (msg.type === "assistant") {
    const text = msg.content.filter((p) => p.type === "text").map((p) => p.text).join("\n\n");
    const reasoning = msg.content.filter((p) => p.type === "reasoning").map((p) => {
      const ms = p.time?.completed !== void 0 && p.time?.created !== void 0 ? Math.max(0, p.time.completed - p.time.created) : void 0;
      return { text: p.text, durationMs: ms };
    });
    const tools = msg.content.filter((p) => p.type === "tool").map((p) => {
      const st = p.state;
      const view = {
        id: p.id,
        name: p.name,
        status: st.status,
        durationMs: toolDurationMs(p),
        preview: st.input ? summarizeToolInput(st.input) : void 0
      };
      const target = subagentTargetOf(p.name, st.input, st.metadata);
      if (target) {
        view.subagent = target;
        view.preview = target.description ?? target.agent ?? view.preview;
      }
      return view;
    });
    return {
      id: msg.id,
      role: "assistant",
      text,
      time: msg.time.created,
      tools,
      reasoning,
      files: [],
      media: toolMediaToView(msg.content),
      // Server usage for THIS step only (the session aggregate lives on SessionView).
      tokens: msg.tokens ? tokensToView(msg.tokens) : void 0,
      // The step's own model, so a mid-dialog switch does not rewrite history.
      model: modelRefToView(msg.model)
    };
  }
  return null;
}
function countCompactions(messages) {
  return messages.filter((m) => m.type === "compaction").length;
}
function modelRefToView(m) {
  if (!m || typeof m.id !== "string" || typeof m.providerID !== "string") {
    return void 0;
  }
  return { providerID: m.providerID, id: m.id };
}
var SUBAGENT_TOOL_NAMES = /* @__PURE__ */ new Set(["subagent", "task"]);
function isSubagentToolName(name) {
  return SUBAGENT_TOOL_NAMES.has(name);
}
function hasSubagentCall(msg) {
  return msg.type === "assistant" && msg.content.some((p) => p.type === "tool" && isSubagentToolName(p.name));
}
var SUBAGENT_MAX_STEPS = 10;
var SUBAGENT_TEXT_MAX_CHARS = 4e3;
var SUBAGENT_REASONING_MAX_CHARS = 2e3;
var SUBAGENT_MAX_CHILDREN = 16;
function subagentTargetOf(name, input, metadata) {
  if (!isSubagentToolName(name)) {
    return void 0;
  }
  const sessionID = stringField(metadata, "sessionID") ?? stringField(metadata, "sessionId");
  const target = {
    agent: stringField(input, "agent"),
    description: stringField(input, "description") ?? stringField(input, "task"),
    sessionID
  };
  return target;
}
function stringField(source, key) {
  const value = source?.[key];
  return typeof value === "string" && value.trim() ? value : void 0;
}
function clip(text, max) {
  return text.length <= max ? text : `${text.slice(0, max)}\u2026`;
}
function subagentSteps(messages, limit) {
  const all = [];
  for (const msg of messages) {
    if (msg.type !== "assistant") {
      continue;
    }
    const text = msg.content.filter((p) => p.type === "text").map((p) => p.text).join("\n\n");
    const reasoning = msg.content.filter((p) => p.type === "reasoning").map((p) => {
      const ms = p.time?.completed !== void 0 && p.time?.created !== void 0 ? Math.max(0, p.time.completed - p.time.created) : void 0;
      return { text: clip(p.text, SUBAGENT_REASONING_MAX_CHARS), ...ms !== void 0 ? { durationMs: ms } : {} };
    });
    const tools = msg.content.filter((p) => p.type === "tool").map((p) => {
      const st = p.state;
      return {
        id: p.id,
        name: p.name,
        status: st.status,
        durationMs: toolDurationMs(p),
        preview: st.input ? summarizeToolInput(st.input) : void 0
      };
    });
    if (!text.trim() && tools.length === 0 && reasoning.every((r) => !r.text.trim())) {
      continue;
    }
    all.push({
      id: msg.id,
      text: clip(text, SUBAGENT_TEXT_MAX_CHARS),
      time: msg.time.created,
      tools,
      reasoning
    });
  }
  return { steps: all.length > limit ? all.slice(all.length - limit) : all, total: all.length };
}
function isBusySession(session) {
  const busy = session.time.busy;
  if (busy === void 0) {
    return false;
  }
  const idle = session.time.idle;
  return idle === void 0 || busy > idle;
}
function subagentToView(child, messages) {
  const busy = child.time.busy;
  const idle = child.time.idle;
  const running = isBusySession({ time: child.time });
  const status = running ? "running" : child.outcome === "failed" ? "error" : "completed";
  const { steps, total } = subagentSteps(messages, SUBAGENT_MAX_STEPS);
  const startedAt = busy ?? child.time.created;
  const finishedAt = running ? void 0 : idle ?? startedAt;
  return {
    sessionID: child.id,
    agent: child.agent,
    description: child.title,
    status,
    startedAt,
    ...finishedAt !== void 0 ? { finishedAt } : {},
    steps,
    totalSteps: total
  };
}

// src/dictation/tts.ts
import { spawn as spawn4 } from "node:child_process";
import * as fs4 from "node:fs";
import * as os2 from "node:os";
import * as path4 from "node:path";

// src/dictation/asr.ts
import { spawn as spawn3 } from "child_process";
import * as fs3 from "fs";
import * as path3 from "path";

// src/dictation/whisper.ts
import { spawn as spawn2 } from "child_process";
import * as fs2 from "fs";
import * as os from "os";
import * as path2 from "path";
import * as vscode from "vscode";
var TRANSCRIBE_TIMEOUT_MS = 18e4;
var MODEL_FILE = "ggml-large-v3-turbo-q5_0.bin";
function voiceHome() {
  const override = process.env.VOICE_INPUT_HOME;
  if (override && override.trim()) {
    return override.trim();
  }
  return path2.join(process.env.LOCALAPPDATA ?? os.homedir(), "voice-input");
}
function whisperDir() {
  return path2.join(voiceHome(), "whisper");
}
function cliPath() {
  return path2.join(whisperDir(), "whisper-cli.exe");
}
function modelPath() {
  return path2.join(whisperDir(), MODEL_FILE);
}
function setupScript() {
  return path2.join(voiceHome(), "setup.ps1");
}
function isReady() {
  return fs2.existsSync(cliPath()) && fs2.existsSync(modelPath());
}
async function ensureInstalledInteractive() {
  if (isReady()) {
    return;
  }
  const setup = setupScript();
  if (!fs2.existsSync(setup)) {
    throw new Error(
      `\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u0447\u0438 \u043D\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E. \u0417\u0430\u043F\u0443\u0441\u0442\u0438 \u043E\u0434\u0438\u043D \u0440\u0430\u0437:
powershell -NoProfile -ExecutionPolicy Bypass -File "${path2.join("01_Processes", "voice_input", "setup.ps1")}"
(\u0438\u0437 \u043A\u043E\u0440\u043D\u044F workspace; \u0441\u043A\u0440\u0438\u043F\u0442 \u043A\u043B\u0430\u0434\u0451\u0442 whisper \u0432 ${whisperDir()})`
    );
  }
  await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434: \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u044F", cancellable: false },
    async (progress) => {
      progress.report({ message: "\u041F\u0435\u0440\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A \u043A\u0430\u0447\u0430\u0435\u0442 \u043C\u043E\u0434\u0435\u043B\u044C (~550 \u041C\u0411), \u044D\u0442\u043E \u043D\u0430\u0434\u043E\u043B\u0433\u043E" });
      await runFile(setup);
      if (!isReady()) {
        throw new Error("\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C, \u043D\u043E \u0444\u0430\u0439\u043B\u043E\u0432 \u043D\u0435\u0442 \u2014 \u043F\u0440\u043E\u0432\u0435\u0440\u044C \u0432\u044B\u0432\u043E\u0434 setup.ps1.");
      }
    }
  );
}
async function transcribeBuffer(buffer, language) {
  if (!isReady()) {
    throw new Error("\u0420\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u0447\u0438 \u043D\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E.");
  }
  const dir = path2.join(os.tmpdir(), "opencode-gui-dictation");
  await fs2.promises.mkdir(dir, { recursive: true });
  const stamp = `${Date.now().toString(36)}-${Math.floor(Math.random() * 65535).toString(16)}`;
  const wav = path2.join(dir, `stt-${stamp}.wav`);
  const outBase = path2.join(dir, `stt-${stamp}`);
  await fs2.promises.writeFile(wav, buffer);
  const threads = Math.max(2, (os.cpus()?.length ?? 4) - 1);
  const args = [
    "-m",
    modelPath(),
    "-f",
    wav,
    "-l",
    language || "ru",
    "-t",
    String(threads),
    "-nt",
    "-np",
    "-otxt",
    "-of",
    outBase
  ];
  try {
    await run(cliPath(), args, TRANSCRIBE_TIMEOUT_MS);
    const raw = await fs2.promises.readFile(`${outBase}.txt`, "utf8");
    return raw.split(/\r?\n/).map((line) => line.replace(/^\[[^\]]*\]\s*/, "").trim()).filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
  } finally {
    await Promise.all([wav, `${outBase}.txt`].map((file) => fs2.promises.rm(file, { force: true }).catch(() => void 0)));
  }
}
function powershell() {
  const root = process.env.SystemRoot ?? "C:\\Windows";
  const candidate = path2.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  return fs2.existsSync(candidate) ? candidate : "powershell.exe";
}
function runFile(script) {
  return run(powershell(), ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", script], 0);
}
function run(exe, args, timeoutMs) {
  return new Promise((resolve5, reject) => {
    const proc = spawn2(exe, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    proc.stdout?.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    proc.stderr?.on("data", (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-600);
    });
    const timer = timeoutMs > 0 ? setTimeout(() => {
      proc.kill();
      reject(new Error("\u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u043B\u043E\u0436\u0438\u043B\u043E\u0441\u044C \u0432 \u043B\u0438\u043C\u0438\u0442 \u0432\u0440\u0435\u043C\u0435\u043D\u0438"));
    }, timeoutMs) : void 0;
    proc.on("error", (err) => {
      if (timer) {
        clearTimeout(timer);
      }
      reject(err);
    });
    proc.on("exit", (code) => {
      if (timer) {
        clearTimeout(timer);
      }
      if (code === 0) {
        resolve5(stdout);
      } else {
        reject(new Error(stderr.trim() || `exit ${code}`));
      }
    });
  });
}

// src/dictation/asr.ts
var PORT = Number(process.env.VOICE_ASR_PORT ?? 8791);
var BASE_URL = `http://127.0.0.1:${PORT}`;
function serviceUrl(path11) {
  return `${BASE_URL}${path11}`;
}
var PROBE_TIMEOUT_MS = 700;
var START_WAIT_MS = 2e4;
var TRANSCRIBE_TIMEOUT_MS2 = 12e4;
function engineForLanguage(language) {
  const value = (language || "").trim().toLowerCase();
  if (value === "en" || value === "de" || value === "fr" || value === "es") {
    return "whisper";
  }
  return "either";
}
function serviceCandidates(workspaceDir) {
  const out = [];
  const fromSetting = (process.env.VOICE_ASR_DIR ?? "").trim();
  if (fromSetting) {
    out.push(fromSetting);
  }
  if (workspaceDir) {
    out.push(path3.join(workspaceDir, "01_Processes", "voice_input"));
  }
  out.push(path3.join(voiceHome(), "asr"));
  return out;
}
function serviceDir(workspaceDir) {
  for (const dir of serviceCandidates(workspaceDir)) {
    try {
      if (fs3.existsSync(path3.join(dir, "voice_input", "asr_service.py"))) {
        return dir;
      }
    } catch {
    }
  }
  return void 0;
}
function pythonCandidates() {
  if (process.platform !== "win32") {
    return [["python3"]];
  }
  return [["pyw", "-3"], ["pythonw"], ["py", "-3"]];
}
async function health() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const response = await fetch(serviceUrl("/health"), { signal: controller.signal });
    if (!response.ok) {
      return void 0;
    }
    const body = await response.json();
    return {
      ready: body.ready === true,
      engine: typeof body.engine === "string" ? body.engine : void 0,
      detail: typeof body.detail === "string" ? body.detail : void 0
    };
  } catch {
    return void 0;
  } finally {
    clearTimeout(timer);
  }
}
function sleep2(ms) {
  return new Promise((resolve5) => setTimeout(resolve5, ms));
}
async function spawnService(dir) {
  for (const [exe, ...args] of pythonCandidates()) {
    const started = await spawnOnce(exe, [...args, "-m", "voice_input", "serve"], dir);
    if (started) {
      return;
    }
  }
}
function spawnOnce(exe, args, dir) {
  return new Promise((resolve5) => {
    let settled = false;
    const done = (ok) => {
      if (!settled) {
        settled = true;
        resolve5(ok);
      }
    };
    try {
      const child = spawn3(exe, args, { cwd: dir, windowsHide: true, detached: true, stdio: "ignore" });
      child.once("error", () => done(false));
      child.once("spawn", () => {
        child.unref();
        done(true);
      });
    } catch {
      done(false);
    }
  });
}
async function waitForReady() {
  const deadline = Date.now() + START_WAIT_MS;
  while (Date.now() < deadline) {
    const status = await health();
    if (status?.ready) {
      return true;
    }
    await sleep2(400);
  }
  return false;
}
function prepareService(workspaceDir) {
  const dir = serviceDir(workspaceDir);
  if (!dir) {
    return;
  }
  void health().then((status) => {
    if (!status) {
      void spawnService(dir);
    }
  });
}
async function ensureService(workspaceDir) {
  const current = await health();
  if (current?.ready) {
    return true;
  }
  if (current && !current.ready) {
    return waitForReady();
  }
  const dir = serviceDir(workspaceDir);
  if (!dir) {
    return false;
  }
  await spawnService(dir);
  return waitForReady();
}
async function postWav(buffer) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS2);
  try {
    const response = await fetch(serviceUrl("/transcribe"), {
      method: "POST",
      headers: { "content-type": "audio/wav" },
      body: buffer,
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`asr service answered ${response.status}`);
    }
    const body = await response.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) {
      return "";
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}
async function transcribeTake(buffer, language, workspaceDir) {
  const preferred = engineForLanguage(language);
  if (preferred !== "whisper" && await ensureService(workspaceDir)) {
    try {
      const text2 = await postWav(buffer);
      return { text: text2, engine: "gigaam" };
    } catch {
    }
  }
  const text = await transcribeBuffer(buffer, language);
  return { text, engine: "whisper" };
}

// src/dictation/tts.ts
var TIMEOUT_MS = 2e4;
var KEEP_MS = 24 * 60 * 60 * 1e3;
function voiceDir() {
  return path4.join(os2.tmpdir(), "opencode-voice");
}
function pruneVoiceDir(dir, now = Date.now()) {
  let entries;
  try {
    entries = fs4.readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = path4.join(dir, name);
    try {
      if (now - fs4.statSync(full).mtimeMs > KEEP_MS) {
        fs4.unlinkSync(full);
      }
    } catch {
    }
  }
}
function runPython(args, cwd) {
  return new Promise((resolve5, reject) => {
    const child = spawn4("py", ["-3", ...args], { cwd, windowsHide: true, stdio: "ignore" });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("speech synthesis timed out"));
    }, TIMEOUT_MS);
    child.once("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve5();
      } else {
        reject(new Error(`speech synthesis failed (exit ${code})`));
      }
    });
  });
}
async function synthesizeSpeech(text, workspaceDir) {
  const spoken = (text ?? "").trim();
  if (!spoken) {
    throw new Error("nothing to say");
  }
  const project = serviceDir(workspaceDir);
  if (!project) {
    throw new Error("voice_input project not found");
  }
  const dir = voiceDir();
  fs4.mkdirSync(dir, { recursive: true });
  pruneVoiceDir(dir);
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const textFile = path4.join(dir, `${stamp}.txt`);
  const outFile = path4.join(dir, `${stamp}.mp3`);
  fs4.writeFileSync(textFile, spoken, "utf8");
  try {
    await runPython(["-m", "voice_input", "tts", "--text-file", textFile, "--out", outFile], project);
  } catch (err) {
    try {
      fs4.unlinkSync(textFile);
    } catch {
    }
    throw err;
  }
  try {
    fs4.unlinkSync(textFile);
  } catch {
  }
  if (!fs4.existsSync(outFile) || fs4.statSync(outFile).size === 0) {
    throw new Error("speech synthesis produced no audio");
  }
  return { file: outFile };
}

// src/balance.ts
var SYMBOLS = { USD: "$", CNY: "\xA5", EUR: "\u20AC", RUB: "\u20BD" };
function formatMoney(currency, value) {
  const symbol = SYMBOLS[currency.toUpperCase()];
  const figure = value.toFixed(2);
  return symbol ? `${symbol} ${figure}` : `${figure} ${currency.toUpperCase()}`;
}
function num(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return void 0;
}
function record(value) {
  return typeof value === "object" && value !== null ? value : void 0;
}
var bearer = (key) => ({
  authorization: `Bearer ${key}`,
  accept: "application/json"
});
var deepseek = {
  headers: bearer,
  sources: [{
    url: "https://api.deepseek.com/user/balance",
    parse(body) {
      const infos = record(body)?.["balance_infos"];
      const rows = Array.isArray(infos) ? infos.map(record).filter((r) => r !== void 0) : [];
      if (rows.length === 0) {
        throw new Error("\u0432 \u043E\u0442\u0432\u0435\u0442\u0435 \u043D\u0435\u0442 \u0431\u0430\u043B\u0430\u043D\u0441\u0430");
      }
      const read3 = (r) => {
        const currency = typeof r["currency"] === "string" ? r["currency"] : "USD";
        return {
          currency,
          total: num(r["total_balance"]),
          granted: num(r["granted_balance"]),
          toppedUp: num(r["topped_up_balance"])
        };
      };
      const wallets = rows.map(read3);
      const wallet = wallets.find((w) => (w.total ?? 0) > 0) ?? wallets.find((w) => w.total !== void 0) ?? wallets[0];
      const total = wallet.total;
      if (total === void 0) {
        throw new Error("\u0432 \u043E\u0442\u0432\u0435\u0442\u0435 \u043D\u0435\u0442 \u0441\u0443\u043C\u043C\u044B");
      }
      const parts = [];
      if (wallet.granted) {
        parts.push(`\u0433\u0440\u0430\u043D\u0442 ${formatMoney(wallet.currency, wallet.granted)}`);
      }
      if (wallet.toppedUp) {
        parts.push(`\u043F\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u043E ${formatMoney(wallet.currency, wallet.toppedUp)}`);
      }
      for (const other of wallets) {
        if (other !== wallet && (other.total ?? 0) > 0) {
          parts.push(`+ ${formatMoney(other.currency, other.total)}`);
        }
      }
      return { currency: wallet.currency, total, ...parts.length > 0 ? { detail: parts.join(" \xB7 ") } : {} };
    }
  }]
};
var openrouter = {
  headers: bearer,
  sources: [
    {
      url: "https://openrouter.ai/api/v1/credits",
      parse(body) {
        const data = record(record(body)?.["data"]);
        if (!data) {
          throw new Error("\u0432 \u043E\u0442\u0432\u0435\u0442\u0435 \u043D\u0435\u0442 \u0434\u0430\u043D\u043D\u044B\u0445 \u0441\u0447\u0451\u0442\u0430");
        }
        const bought = num(data["total_credits"]);
        const used = num(data["total_usage"]);
        if (bought === void 0) {
          throw new Error("\u0432 \u043E\u0442\u0432\u0435\u0442\u0435 \u043D\u0435\u0442 \u0441\u0443\u043C\u043C\u044B");
        }
        const left = Math.max(0, bought - (used ?? 0));
        const parts = [`\u043A\u0443\u043F\u043B\u0435\u043D\u043E ${formatMoney("USD", bought)}`];
        if (used !== void 0) {
          parts.push(`\u043F\u043E\u0442\u0440\u0430\u0447\u0435\u043D\u043E ${formatMoney("USD", used)}`);
        }
        if (left === 0) {
          parts.push("\u043A\u0440\u0435\u0434\u0438\u0442\u043E\u0432 \u043D\u0435\u0442 \u2014 free-\u043C\u043E\u0434\u0435\u043B\u0438 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0442, \u043F\u043B\u0430\u0442\u043D\u044B\u0435 \u043D\u0435\u0442");
        }
        return { currency: "USD", total: left, detail: parts.join(" \xB7 ") };
      }
    },
    {
      url: "https://openrouter.ai/api/v1/key",
      parse(body) {
        const data = record(record(body)?.["data"]);
        if (!data) {
          throw new Error("\u0432 \u043E\u0442\u0432\u0435\u0442\u0435 \u043D\u0435\u0442 \u0434\u0430\u043D\u043D\u044B\u0445 \u043A\u043B\u044E\u0447\u0430");
        }
        const usage = num(data["usage"]);
        const spent = usage !== void 0 ? `\u043F\u043E\u0442\u0440\u0430\u0447\u0435\u043D\u043E ${formatMoney("USD", usage)}` : void 0;
        const remaining = num(data["limit_remaining"]);
        const limit = num(data["limit"]);
        const cap = limit !== void 0 ? `\u043B\u0438\u043C\u0438\u0442 \u043A\u043B\u044E\u0447\u0430 ${formatMoney("USD", limit)}` : void 0;
        if (remaining === void 0) {
          return {
            currency: "USD",
            ...spent || cap ? { detail: [cap, spent].filter((x) => Boolean(x)).join(" \xB7 ") } : {}
          };
        }
        const head = remaining !== void 0 && cap ? `${cap}, \u043E\u0441\u0442\u0430\u0442\u043E\u043A ${formatMoney("USD", remaining)}` : cap;
        const detail = [head, spent].filter((x) => Boolean(x)).join(" \xB7 ");
        return { currency: "USD", total: remaining, ...detail ? { detail } : {} };
      }
    }
  ]
};
var ADAPTERS = { deepseek, openrouter };
function balanceAdapter(integrationID) {
  return ADAPTERS[integrationID];
}
function supportedBalanceProviders() {
  return Object.keys(ADAPTERS);
}
function pickCredential(entries, options) {
  const usable = entries.filter((e) => {
    const key = e.value?.key;
    return e.value?.type === "key" && typeof key === "string" && key.trim() !== "";
  });
  const match = options.credentialID ? usable.find((e) => e.id === options.credentialID) : usable.find((e) => e.active && e.integrationID === options.integrationID);
  if (!match) {
    return void 0;
  }
  return { id: match.id, label: match.label, key: match.value.key.trim() };
}
var PROBE_TIMEOUT_MS2 = 1e4;
var FAILED_STATUS = {
  401: "\u043A\u043B\u044E\u0447 \u043D\u0435 \u043F\u0440\u0438\u043D\u044F\u0442 (401)",
  403: "\u0434\u043E\u0441\u0442\u0443\u043F \u0437\u0430\u043A\u0440\u044B\u0442 (403)",
  404: "\u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043D\u0435 \u043E\u0442\u0434\u0430\u0451\u0442 \u0431\u0430\u043B\u0430\u043D\u0441 \u043F\u043E \u044D\u0442\u043E\u043C\u0443 \u0430\u0434\u0440\u0435\u0441\u0443",
  429: "\u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043F\u0440\u0438\u0442\u043E\u0440\u043C\u043E\u0437\u0438\u043B \u0437\u0430\u043F\u0440\u043E\u0441\u044B (429)"
};
async function probeBalance(integrationID, key, fetchImpl = fetch, now = Date.now) {
  const adapter = balanceAdapter(integrationID);
  if (!adapter) {
    return { ok: false, message: "\u042D\u0442\u043E\u0442 \u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043D\u0435 \u043E\u0442\u0434\u0430\u0451\u0442 \u0431\u0430\u043B\u0430\u043D\u0441 \u043F\u043E \u043A\u043B\u044E\u0447\u0443." };
  }
  const headers = adapter.headers(key);
  let lastStatus;
  let parsed;
  for (const source of adapter.sources) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS2);
    let body;
    try {
      const res = await fetchImpl(source.url, { method: "GET", headers, signal: controller.signal });
      if (!res.ok) {
        lastStatus = res.status;
        continue;
      }
      body = await res.json();
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return {
        ok: false,
        message: aborted ? "\u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B \u0437\u0430 10 \u0441\u0435\u043A\u0443\u043D\u0434" : "\u043D\u0435 \u0434\u043E\u0441\u0442\u0443\u0447\u0430\u043B\u0441\u044F \u0434\u043E \u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440\u0430"
      };
    } finally {
      clearTimeout(timer);
    }
    try {
      parsed = source.parse(body);
      break;
    } catch {
      parsed = void 0;
    }
  }
  if (!parsed) {
    return {
      ok: false,
      message: lastStatus !== void 0 ? FAILED_STATUS[lastStatus] ?? `\u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043E\u0442\u0432\u0435\u0442\u0438\u043B ${lastStatus}` : "\u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440 \u043E\u0442\u0432\u0435\u0442\u0438\u043B \u043D\u0435\u043F\u043E\u043D\u044F\u0442\u043D\u043E \u2014 \u0444\u043E\u0440\u043C\u0430\u0442 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0441\u044F"
    };
  }
  const amount = parsed.total === void 0 ? "\u0431\u0435\u0437 \u043B\u0438\u043C\u0438\u0442\u0430" : formatMoney(parsed.currency, parsed.total);
  return {
    ok: true,
    amount,
    ...parsed.detail ? { detail: parsed.detail } : {},
    checkedAt: now()
  };
}
function balanceView(integrationID, credential, probe) {
  return {
    integrationID,
    credentialID: credential.id,
    label: credential.label,
    ...probe.ok ? {
      state: "ok",
      amount: probe.amount,
      ...probe.detail ? { detail: probe.detail } : {},
      checkedAt: probe.checkedAt
    } : { state: "error", message: probe.message }
  };
}
async function probeAll(rows, fetchImpl = fetch, now = Date.now, only) {
  const results = await Promise.all(
    Object.keys(ADAPTERS).map(async (integrationID) => {
      if (only && !only.has(integrationID)) {
        return void 0;
      }
      const picked = pickCredential(rows, { integrationID });
      if (!picked) {
        return void 0;
      }
      const probe = await probeBalance(integrationID, picked.key, fetchImpl, now);
      return balanceView(integrationID, picked, probe);
    })
  );
  return results.filter((view) => view !== void 0);
}

// src/dictation/duck.ts
import { spawn as spawn5 } from "node:child_process";
var MAX_SECONDS = 30;
function duckOtherAudio(stopFile, workspaceDir) {
  const project = serviceDir(workspaceDir);
  if (!project) {
    return;
  }
  try {
    const child = spawn5(
      "py",
      ["-3", "-m", "voice_input", "duck", "--stop-file", stopFile, "--max-seconds", String(MAX_SECONDS)],
      { cwd: project, windowsHide: true, stdio: "ignore" }
    );
    child.once("error", () => void 0);
    child.unref();
  } catch {
  }
}

// src/dictation/voiceBlock.ts
var VOICE_INSTRUCTION_KEY = "voice-answers";
var VOICE_INSTRUCTION = [
  "\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0440\u0435\u0436\u0438\u043C \u043F\u0430\u043D\u0435\u043B\u0438 \u0432\u043A\u043B\u044E\u0447\u0451\u043D: \u043E\u0442\u0432\u0435\u0442 \u0447\u0438\u0442\u0430\u044E\u0442 \u0432\u0441\u043B\u0443\u0445.",
  "\u0412 \u043A\u043E\u043D\u0446\u0435 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043E\u0442\u0432\u0435\u0442\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u0431\u043B\u043E\u043A \u0432\u0438\u0434\u0430",
  "[[voice]]\u0434\u0432\u0435-\u0442\u0440\u0438 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0435 \u0444\u0440\u0430\u0437\u044B[[/voice]]",
  "\u0412 \u0431\u043B\u043E\u043A\u0435: \u0447\u0442\u043E \u0441\u0434\u0435\u043B\u0430\u043D\u043E, \u0433\u043B\u0430\u0432\u043D\u044B\u0439 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0438 \u0447\u0442\u043E \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C.",
  "\u0411\u0435\u0437 \u043A\u043E\u0434\u0430, \u043F\u0443\u0442\u0435\u0439, \u0438\u043C\u0451\u043D \u0444\u0430\u0439\u043B\u043E\u0432, \u0445\u0435\u0448\u0435\u0439, \u0441\u0441\u044B\u043B\u043E\u043A \u0438 markdown - \u044D\u0442\u043E \u043F\u0440\u043E\u0438\u0437\u043D\u0435\u0441\u0443\u0442 \u0432\u0441\u043B\u0443\u0445."
].join(" ");
var VOICE_BLOCK = /\[\[voice\]\]([\s\S]*?)\[\[\/voice\]\]/i;
function extractVoiceBlock(text) {
  const source = text ?? "";
  const match = VOICE_BLOCK.exec(source);
  if (!match) {
    return { visible: source, spoken: "" };
  }
  const spoken = (match[1] ?? "").trim();
  const stripped = `${source.slice(0, match.index)}${source.slice(match.index + match[0].length)}`;
  const visible = stripped.replace(/\n{3,}/g, "\n\n").trim();
  return { visible: visible || source.trim(), spoken };
}
function summarizePrompt(answer) {
  return [
    "\u0421\u043E\u0436\u043C\u0438 \u043E\u0442\u0432\u0435\u0442 \u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442\u0430 \u0434\u043E \u0434\u0432\u0443\u0445-\u0442\u0440\u0451\u0445 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0445 \u0444\u0440\u0430\u0437 \u0434\u043B\u044F \u043F\u0440\u043E\u0438\u0437\u043D\u0435\u0441\u0435\u043D\u0438\u044F \u0433\u043E\u043B\u043E\u0441\u043E\u043C.",
    "\u0427\u0442\u043E \u0441\u0434\u0435\u043B\u0430\u043D\u043E, \u0433\u043B\u0430\u0432\u043D\u044B\u0439 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442, \u0447\u0442\u043E \u043E\u0441\u0442\u0430\u043B\u043E\u0441\u044C.",
    "\u0411\u0435\u0437 \u043A\u043E\u0434\u0430, \u043F\u0443\u0442\u0435\u0439, \u0438\u043C\u0451\u043D \u0444\u0430\u0439\u043B\u043E\u0432, \u0445\u0435\u0448\u0435\u0439, \u0441\u0441\u044B\u043B\u043E\u043A \u0438 markdown.",
    "\u041D\u0435 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0439 \u0442\u043E\u0433\u043E, \u0447\u0435\u0433\u043E \u043D\u0435\u0442 \u0432 \u043E\u0442\u0432\u0435\u0442\u0435. \u0412\u0435\u0440\u043D\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u0442\u0435\u043A\u0441\u0442.",
    "",
    "\u041E\u0442\u0432\u0435\u0442:",
    (answer ?? "").slice(0, 6e3)
  ].join("\n");
}

// src/handlers/voice.ts
import * as vscode2 from "vscode";
var VOICE_CONFIG_KEY = "voiceAnswers";
function voiceAnswersEnabled() {
  return vscode2.workspace.getConfiguration("opencode-gui").get(VOICE_CONFIG_KEY) === true;
}
var voiceHandlers = {
  async setVoiceMode(ctx, msg) {
    const enabled = msg.enabled === true;
    await vscode2.workspace.getConfiguration("opencode-gui").update(
      VOICE_CONFIG_KEY,
      enabled,
      vscode2.ConfigurationTarget.Global
    );
    ctx.post({ type: "voiceState", enabled });
    if (ctx.sessionID) {
      try {
        await setSessionInstruction(
          ctx.sessionID,
          VOICE_INSTRUCTION_KEY,
          enabled ? VOICE_INSTRUCTION : void 0
        );
      } catch {
      }
    }
  },
  async voiceDone(ctx) {
    ctx.finishVoice();
  }
};

// src/constants.ts
var VIEW_ID = "opencode-gui.chatView";
var ATTENTION_POLL_MS = 2e4;
var ATTENTION_MAX_SESSIONS = 15;
var PREVIEW_MAX_SESSIONS = 20;
var PREVIEW_MAX_CHARS = 60;
var SELECTION_MAX_CHARS = 4e3;
var ATTACH_MAX_BASE64_CHARS = 7e6;
var BUILD_AGENT = "build";
var SUBAGENT_REFRESH_MS = 900;

// src/util.ts
function formatError(err) {
  return err instanceof Error ? err.message : String(err);
}
function sleepMs(ms) {
  return new Promise((resolve5) => setTimeout(resolve5, ms));
}

// src/catalogLoad.ts
var CATALOG_RETRY_DELAYS_MS = [1500, 3e3, 5e3];
var WARMUP_MESSAGE = /did not finish activating/i;
function isPluginWarmupError(err) {
  if (typeof err === "string") {
    return WARMUP_MESSAGE.test(err);
  }
  if (typeof err !== "object" || err === null) {
    return false;
  }
  const shaped = err;
  if (shaped.service === "plugin") {
    return true;
  }
  for (const text of [shaped.message, shaped.detail]) {
    if (typeof text === "string" && WARMUP_MESSAGE.test(text)) {
      return true;
    }
  }
  return shaped.status === 503 || shaped.cause?.status === 503;
}
async function loadOnce(source) {
  const [models, defaultModel, agents] = await Promise.all([
    source.listModels(),
    source.getDefaultModel(),
    source.listAgents()
  ]);
  return { models, defaultModel, agents };
}
async function loadCatalogs(source) {
  const sleep4 = source.sleep ?? sleepMs;
  const delays = source.delaysMs ?? CATALOG_RETRY_DELAYS_MS;
  for (let attempt = 0; ; attempt++) {
    try {
      return await loadOnce(source);
    } catch (err) {
      if (attempt >= delays.length || !isPluginWarmupError(err)) {
        throw err;
      }
      await sleep4(delays[attempt]);
    }
  }
}

// src/diag.ts
var diagStorage;
var diagQueue = [];
var diagWriting = false;
var diagTrimmed = false;
function setDiagStorage(storageUri) {
  diagStorage = storageUri;
}
function diagLine(dir, msg) {
  const t = (/* @__PURE__ */ new Date()).toISOString().slice(11, 23);
  let summary = "?";
  try {
    const m = msg;
    const raw = msg;
    if (raw && (typeof raw["key"] === "string" || typeof raw["code"] === "string" || typeof raw["answer"] === "object")) {
      return `${t} ${dir} ${m.type ?? "?"} [secret redacted]`;
    }
    const parts = [m.type ?? "?"];
    if (typeof m.sessionID === "string") {
      parts.push(m.sessionID.slice(0, 12));
    }
    if (typeof m.requestID === "string") {
      parts.push(m.requestID.slice(0, 12));
    }
    if (typeof m.state === "string") {
      parts.push(m.state);
    }
    if (typeof m.decision === "string") {
      parts.push(m.decision);
    }
    if (typeof m.text === "string") {
      parts.push(`text[${m.text.length}]`);
    }
    if (Array.isArray(raw["messages"])) {
      parts.push(`n=${raw["messages"].length}`);
    }
    summary = parts.join(" ");
  } catch {
  }
  return `${t} ${dir} ${summary}`;
}
async function diagFlush() {
  if (diagWriting || !diagStorage || diagQueue.length === 0) {
    return;
  }
  diagWriting = true;
  try {
    const fs9 = await import("node:fs");
    const path11 = await import("node:path");
    const dir = diagStorage.fsPath;
    fs9.mkdirSync(dir, { recursive: true });
    const file = path11.join(dir, "opencode-gui-diag.log");
    if (!diagTrimmed) {
      diagTrimmed = true;
      try {
        const st = fs9.statSync(file);
        if (st.size > 3e5) {
          const lines = fs9.readFileSync(file, "utf8").split("\n");
          fs9.writeFileSync(file, lines.slice(-1500).join("\n"));
        }
      } catch {
      }
    }
    const batch = diagQueue.splice(0, diagQueue.length);
    fs9.appendFileSync(file, batch.join("\n") + "\n");
  } catch {
  } finally {
    diagWriting = false;
    if (diagQueue.length > 0) {
      void diagFlush();
    }
  }
}
function diag(dir, msg) {
  if (!diagStorage) {
    return;
  }
  diagQueue.push(diagLine(dir, msg));
  if (diagQueue.length > 200) {
    diagQueue.splice(0, diagQueue.length - 200);
  }
  void diagFlush();
}
function diagError(tag2, err) {
  if (!diagStorage) {
    return;
  }
  const t = (/* @__PURE__ */ new Date()).toISOString().slice(11, 23);
  const what = err instanceof Error ? err.message : String(err);
  diagQueue.push(`${t} ! ${tag2}: ${what.replace(/\s+/g, " ").slice(0, 160)}`);
  if (diagQueue.length > 200) {
    diagQueue.splice(0, diagQueue.length - 200);
  }
  void diagFlush();
}

// src/eventRouter.ts
function isChildStreamEvent(type) {
  return type.startsWith("session.text.") || type.startsWith("session.reasoning.") || type.startsWith("session.tool.") || type.startsWith("session.execution.") || type.startsWith("session.step.") || type.startsWith("session.compaction.") || type === "session.idle" || type === "session.usage.updated";
}
var CHILD_RUN_ENDED = /* @__PURE__ */ new Set([
  "session.execution.succeeded",
  "session.execution.failed",
  "session.execution.interrupted",
  "session.idle"
]);
function routeEvent(provider, event) {
  const current = provider.currentSessionID;
  const sessionID = event.data?.sessionID;
  if (sessionID && sessionID !== current && provider.isChildSession(sessionID) && isChildStreamEvent(event.type)) {
    if (event.type === "session.execution.started") {
      provider.noteSessionLive(sessionID, true);
    } else if (CHILD_RUN_ENDED.has(event.type)) {
      provider.noteSessionLive(sessionID, false);
    }
    provider.scheduleSubagentRefresh();
    return;
  }
  switch (event.type) {
    case "session.text.started":
      if (event.data.sessionID === current) {
        provider.post({ type: "textStarted", assistantMessageID: event.data.assistantMessageID });
        provider.post({ type: "execution", state: "started", sessionID: event.data.sessionID });
      }
      break;
    case "session.text.delta":
      if (event.data.sessionID === current) {
        provider.post({
          type: "textDelta",
          assistantMessageID: event.data.assistantMessageID,
          delta: event.data.delta
        });
      }
      break;
    case "session.text.ended":
      if (event.data.sessionID === current) {
        void provider.refreshCurrent();
        void provider.refreshSessions();
      }
      break;
    case "session.reasoning.started":
      if (event.data.sessionID === current) {
        provider.post({
          type: "reasoningStarted",
          assistantMessageID: event.data.assistantMessageID,
          ordinal: event.data.ordinal
        });
      }
      break;
    case "session.reasoning.delta":
      if (event.data.sessionID === current) {
        provider.post({
          type: "reasoningDelta",
          assistantMessageID: event.data.assistantMessageID,
          ordinal: event.data.ordinal,
          delta: event.data.delta
        });
      }
      break;
    case "session.reasoning.ended":
      if (event.data.sessionID === current) {
        provider.post({
          type: "reasoningEnded",
          assistantMessageID: event.data.assistantMessageID,
          ordinal: event.data.ordinal
        });
        void provider.refreshCurrent();
      }
      break;
    case "session.tool.called":
      if (event.data.sessionID === current) {
        const raw = event.data;
        const name = raw.name ?? raw.tool ?? "tool";
        provider.post({
          type: "toolCalled",
          assistantMessageID: raw.assistantMessageID,
          callID: raw.id,
          name,
          preview: summarizeToolInput(raw.input ?? {})
        });
        if (isSubagentToolName(name)) {
          provider.scheduleSubagentRefresh();
        }
      }
      break;
    case "session.tool.success":
    case "session.tool.failed": {
      if (event.data.sessionID === current) {
        const data = event.data;
        const base = {
          type: "toolDone",
          assistantMessageID: event.data.assistantMessageID,
          callID: event.data.id,
          status: event.type === "session.tool.success" ? "completed" : "error"
        };
        if (event.type === "session.tool.failed" && data.error !== void 0) {
          provider.post({ ...base, error: data.error });
        } else {
          provider.post(base);
        }
      }
      break;
    }
    case "session.execution.started":
      provider.noteSessionLive(event.data.sessionID, true);
      provider.post({ type: "execution", state: "started", sessionID: event.data.sessionID });
      break;
    case "session.execution.succeeded":
    case "session.execution.failed":
    case "session.execution.interrupted": {
      const state = event.type === "session.execution.succeeded" ? "succeeded" : event.type === "session.execution.failed" ? "failed" : "interrupted";
      const execMsg = {
        type: "execution",
        state,
        sessionID: event.data.sessionID
      };
      if (state === "failed") {
        const data = event.data;
        if (data.error !== void 0) {
          execMsg.error = data.error;
        }
      }
      provider.post(execMsg);
      provider.noteSessionLive(event.data.sessionID, false);
      if (event.data.sessionID === current) {
        void provider.refreshCurrent();
      }
      void provider.refreshSessions();
      break;
    }
    case "session.idle":
      provider.post({ type: "execution", state: "succeeded", sessionID: event.data.sessionID });
      provider.noteSessionLive(event.data.sessionID, false);
      provider.onTurnIdle?.(event.data.sessionID);
      if (event.data.sessionID === current) {
        void provider.refreshCurrent();
      }
      void provider.refreshSessions();
      break;
    case "session.created":
      provider.noteChildSession(event.data.parentID, event.data.sessionID);
      if (event.data.parentID === current) {
        void provider.refreshCurrent();
      }
      void provider.refreshSessions();
      break;
    case "session.deleted":
      void provider.refreshSessions();
      break;
    case "permission.asked": {
      const view = permissionToView(event.data);
      const parentID = provider.childParent(view.sessionID);
      provider.post({
        type: "permissionAsked",
        permission: parentID ? { ...view, sessionID: parentID } : view
      });
      break;
    }
    case "permission.replied":
      provider.post({
        type: "permissionReplied",
        requestID: event.data.requestID,
        reply: event.data.reply,
        sessionID: event.data.sessionID
      });
      if (event.data.sessionID === current) {
        void provider.refreshPermissions();
      }
      break;
    case "form.created": {
      const form = event.data.form;
      if (form) {
        const view = formToView(form);
        const parentID = provider.childParent(view.sessionID);
        provider.post({ type: "formAsked", form: parentID ? { ...view, sessionID: parentID } : view });
      }
      break;
    }
    case "form.replied":
    case "form.cancelled": {
      const data = event.data;
      provider.post({
        type: "formSettled",
        formID: data.id,
        sessionID: data.sessionID,
        cancelled: event.type === "form.cancelled"
      });
      if (data.sessionID === current) {
        void provider.refreshForms();
      }
      break;
    }
    case "credential.updated":
    case "credential.switched":
    case "integration.updated":
    case "provider.updated":
    case "model.updated":
    case "models-dev.refreshed":
      void provider.refreshAuthCatalogs();
      break;
    default:
      break;
  }
}

// src/historyGate.ts
function historySignature(snapshot) {
  return `${snapshot.compactions}\0${JSON.stringify(snapshot.views)}`;
}
var HistoryPostGate = class {
  last;
  /** Records the snapshot and reports whether it differs from the last one. */
  accept(snapshot) {
    const signature = historySignature(snapshot);
    const same3 = this.last !== void 0 && this.last.sessionID === snapshot.sessionID && this.last.signature === signature;
    this.last = { sessionID: snapshot.sessionID, signature };
    return !same3;
  }
  /**
   * Forgets the last post. Call when the receiving webview is (re)created: its
   * feed is empty again, so nothing may be treated as "already sent".
   */
  reset() {
    this.last = void 0;
  }
};

// src/sessionSearch.ts
var SEARCH_REINDEX_MIN_MS = 3e3;
var SNIPPET_MAX_CHARS = 180;
var SNIPPET_LEAD_CHARS = 60;
function searchTerms(query) {
  const seen = /* @__PURE__ */ new Set();
  for (const part of query.toLowerCase().split(/\s+/)) {
    if (part) {
      seen.add(part);
    }
  }
  return [...seen];
}
function matchesTerms(lowerText, terms) {
  for (const term of terms) {
    if (!lowerText.includes(term)) {
      return false;
    }
  }
  return Boolean(lowerText);
}
function messageText(msg) {
  if (msg.type === "user") {
    return { role: "user", text: msg.text };
  }
  if (msg.type === "assistant") {
    const text = msg.content.filter((part) => part.type === "text").map((part) => part.text).join("\n\n");
    return { role: "assistant", text };
  }
  return void 0;
}
function extractSearchEntries(messages) {
  const entries = [];
  for (const msg of messages) {
    const visible = messageText(msg);
    if (!visible) {
      continue;
    }
    const text = visible.text.trim();
    if (!text) {
      continue;
    }
    entries.push({ messageID: msg.id, at: msg.time.created, role: visible.role, text });
  }
  return entries;
}
function snippetAround(text, terms, maxChars = SNIPPET_MAX_CHARS) {
  const flat = text.replace(/\s+/g, " ").trim();
  const lower = flat.toLowerCase();
  let hit = -1;
  let hitTerm = "";
  for (const term of terms) {
    const at = lower.indexOf(term);
    if (at !== -1 && (hit === -1 || at < hit)) {
      hit = at;
      hitTerm = term;
    }
  }
  let start = hit <= SNIPPET_LEAD_CHARS ? 0 : hit - SNIPPET_LEAD_CHARS;
  if (hit !== -1 && hit + hitTerm.length > start + maxChars) {
    start = Math.max(0, Math.min(hit, flat.length - maxChars));
  }
  const end = Math.min(flat.length, Math.max(start + maxChars, hit === -1 ? 0 : hit + hitTerm.length));
  const head = start > 0 ? "\u2026" : "";
  const tail = end < flat.length ? "\u2026" : "";
  return `${head}${flat.slice(start, end).trim()}${tail}`;
}
function matchSessionIndex(entries, terms) {
  let hits = 0;
  let newest;
  for (const entry of entries) {
    if (!matchesTerms(entry.text.toLowerCase(), terms)) {
      continue;
    }
    hits += 1;
    newest = entry;
  }
  if (!newest) {
    return void 0;
  }
  return {
    snippet: snippetAround(newest.text, terms),
    snippetTime: newest.at,
    role: newest.role,
    hits
  };
}
async function mapPool(items, limit, fn) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const item = items[next++];
      await fn(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(Math.max(1, limit), items.length) }, worker));
}
var SessionSearchIndex = class {
  constructor(deps, concurrency = 4) {
    this.deps = deps;
    this.concurrency = concurrency;
  }
  cache = /* @__PURE__ */ new Map();
  /** Searches are serialised: two overlapping queries share the one scan. */
  chain = Promise.resolve();
  search(query) {
    const run2 = this.chain.then(() => this.searchNow(query));
    this.chain = run2.catch(() => void 0);
    return run2;
  }
  async searchNow(query) {
    const terms = searchTerms(query);
    if (terms.length === 0) {
      return [];
    }
    const sessions = (await this.deps.loadSessions()).filter((s) => !s.parentID);
    await this.ensureIndexed(sessions);
    const alive = new Set(sessions.map((s) => s.id));
    for (const id of [...this.cache.keys()]) {
      if (!alive.has(id)) {
        this.cache.delete(id);
      }
    }
    const hits = [];
    for (const session of sessions) {
      const cached = this.cache.get(session.id);
      if (!cached) {
        continue;
      }
      const hit = matchSessionIndex(cached.entries, terms);
      if (hit) {
        hits.push({ sessionID: session.id, ...hit });
      }
    }
    return hits;
  }
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  isStale(session, cached, now) {
    if (!cached) {
      return true;
    }
    if (cached.updated === session.time.updated) {
      return false;
    }
    return now - cached.indexedAt >= SEARCH_REINDEX_MIN_MS;
  }
  /**
   * Indexes every session that is missing or moved. A failed session is cached
   * as an updated-but-empty index so one unreadable chat cannot turn every later
   * search into another 1.2s scan.
   */
  async ensureIndexed(sessions) {
    const now = this.now();
    const stale = sessions.filter((s) => this.isStale(s, this.cache.get(s.id), now));
    if (stale.length === 0) {
      return;
    }
    await mapPool(stale, this.concurrency, async (session) => {
      try {
        const messages = await this.deps.loadMessages(session.id);
        this.cache.set(session.id, {
          updated: session.time.updated,
          indexedAt: this.now(),
          entries: extractSearchEntries(messages)
        });
      } catch {
        this.cache.set(session.id, { updated: session.time.updated, indexedAt: this.now(), entries: [] });
      }
    });
  }
};

// src/sessionDiff.ts
function restoreOriginalFromPatch(current, patch) {
  const newline = current.includes("\r\n") ? "\r\n" : "\n";
  const currentLines = current.replace(/\r\n/g, "\n").split("\n");
  const hasFinalNewline = currentLines.at(-1) === "";
  if (hasFinalNewline) {
    currentLines.pop();
  }
  const output = [];
  let cursor = 0;
  let foundHunk = false;
  const lines = patch.replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(lines[i]);
    if (!header) {
      continue;
    }
    foundHunk = true;
    const newStart = Number(header[1]);
    const before = Math.max(0, newStart - 1);
    output.push(...currentLines.slice(cursor, before));
    cursor = before;
    i += 1;
    for (; i < lines.length && !lines[i].startsWith("@@ "); i += 1) {
      const line = lines[i];
      if (line.startsWith("\\")) {
        continue;
      }
      const kind = line[0];
      const text = line.slice(1);
      if (kind === "+") {
        cursor += 1;
      } else if (kind === "-") {
        output.push(text);
      } else if (kind === " ") {
        output.push(text);
        cursor += 1;
      }
    }
    i -= 1;
  }
  if (!foundHunk) {
    return current;
  }
  output.push(...currentLines.slice(cursor));
  return output.join(newline) + (hasFinalNewline ? newline : "");
}

// src/attemptPoll.ts
async function pollAttemptLoop(opts) {
  for (let i = 0; i < opts.maxRounds && opts.isCurrent(); i++) {
    await sleepMs(opts.intervalMs);
    if (!opts.isCurrent()) {
      return void 0;
    }
    const st = await opts.fetchStatus();
    if (st.status === "complete" || st.status === "failed" || st.status === "expired") {
      return st;
    }
    opts.onProgress?.(st);
  }
  return void 0;
}

// src/validate.ts
import * as path5 from "path";
var URL_MAX_LEN = 2048;
var KEY_MAX_LEN = 2e4;
var LABEL_MAX_LEN = 200;
var TEXT_MAX_LEN = 2e5;
var LINE_MAX = 1e7;
function isSafeExternalUrl(url) {
  if (typeof url !== "string" || !url || url.length > URL_MAX_LEN) {
    return false;
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") {
    return false;
  }
  if (parsed.username || parsed.password) {
    return false;
  }
  return true;
}
function isSafeFormAnswer(answer) {
  if (typeof answer !== "object" || answer === null || Array.isArray(answer)) {
    return false;
  }
  for (const v of Object.values(answer)) {
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      continue;
    }
    if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
      continue;
    }
    return false;
  }
  return true;
}
function isOptionalFormAnswer(answer) {
  return answer === void 0 || isSafeFormAnswer(answer);
}
function cleanKey(key) {
  if (typeof key !== "string") {
    return void 0;
  }
  const trimmed = key.trim();
  if (!trimmed || trimmed.length > KEY_MAX_LEN) {
    return void 0;
  }
  return trimmed;
}
function cleanLabel(label) {
  if (typeof label !== "string") {
    return void 0;
  }
  const trimmed = label.trim();
  if (!trimmed || trimmed.length > LABEL_MAX_LEN) {
    return void 0;
  }
  return trimmed;
}
function cleanText(text) {
  if (typeof text !== "string") {
    return void 0;
  }
  if (text.length > TEXT_MAX_LEN) {
    return void 0;
  }
  return text;
}
function cleanLineNumber(value) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > LINE_MAX) {
    return void 0;
  }
  return value;
}
function fileUriInsideWorkspace(uri, workspaceDir) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    return false;
  }
  if (parsed.protocol !== "file:" || parsed.host) {
    return false;
  }
  let p;
  try {
    p = decodeURIComponent(parsed.pathname);
  } catch {
    return false;
  }
  if (/^\/[A-Za-z]:/.test(p)) {
    p = p.slice(1);
  }
  const root = path5.resolve(workspaceDir);
  const resolved = path5.resolve(p);
  const same3 = process.platform === "win32" ? resolved.toLowerCase() === root.toLowerCase() : resolved === root;
  if (same3) {
    return true;
  }
  const prefix = process.platform === "win32" ? root.toLowerCase() + path5.sep : root + path5.sep;
  const target = process.platform === "win32" ? resolved.toLowerCase() : resolved;
  return target.startsWith(prefix);
}
function fileUriToFsPath(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    return void 0;
  }
  if (parsed.protocol !== "file:" || parsed.host) {
    return void 0;
  }
  let p;
  try {
    p = decodeURIComponent(parsed.pathname);
  } catch {
    return void 0;
  }
  if (/^\/[A-Za-z]:/.test(p)) {
    p = p.slice(1);
  }
  return p;
}

// src/authFlows.ts
var AuthController = class {
  constructor(deps) {
    this.deps = deps;
  }
  oauthAttempt;
  cmdAttempt;
  async startOauth(integrationID, methodID, answer) {
    await this.cancelOauth(true);
    try {
      const attempt = await oauthConnect({
        integrationID,
        methodID,
        ...answer ? { answer } : {},
        ...this.deps.workspaceDir ? { directory: this.deps.workspaceDir } : {}
      });
      this.oauthAttempt = { integrationID, attemptID: attempt.attemptID };
      this.deps.post({
        type: "oauthState",
        integrationID,
        attemptID: attempt.attemptID,
        phase: "await",
        mode: attempt.mode,
        url: attempt.url,
        instructions: attempt.instructions
      });
      if (integrationID === "openai" && /chatgpt.*browser/i.test(methodID) && isSafeExternalUrl(attempt.url)) {
        try {
          await this.deps.openExternal?.(attempt.url);
        } catch {
        }
      }
      if (attempt.mode !== "code") {
        void this.pollOauth();
      }
    } catch (err) {
      this.deps.post({ type: "oauthState", integrationID, phase: "failed", message: formatError(err) });
    }
  }
  async pollOauth() {
    const active = this.oauthAttempt;
    if (!active) {
      return;
    }
    const isCurrent = () => this.oauthAttempt?.attemptID === active.attemptID;
    let terminal;
    try {
      terminal = await pollAttemptLoop({
        maxRounds: 150,
        intervalMs: 2e3,
        isCurrent,
        fetchStatus: () => oauthStatus(active.integrationID, active.attemptID, this.deps.workspaceDir)
      });
    } catch (err) {
      this.oauthAttempt = void 0;
      this.deps.post({ type: "oauthState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "failed", message: formatError(err) });
      return;
    }
    if (!isCurrent()) {
      return;
    }
    if (!terminal) {
      return;
    }
    if (terminal.status === "complete") {
      this.oauthAttempt = void 0;
      this.deps.post({ type: "oauthState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "done" });
      await this.deps.onAuthChanged();
      return;
    }
    this.oauthAttempt = void 0;
    this.deps.post({
      type: "oauthState",
      integrationID: active.integrationID,
      attemptID: active.attemptID,
      phase: terminal.status,
      message: terminal.status === "failed" ? terminal.message : "Authorization expired, start over."
    });
  }
  async completeOauth(code) {
    const active = this.oauthAttempt;
    if (!active) {
      return;
    }
    const isCurrent = () => this.oauthAttempt?.attemptID === active.attemptID;
    try {
      await oauthComplete(active.integrationID, active.attemptID, code, this.deps.workspaceDir);
      for (let i = 0; i < 10 && isCurrent(); i++) {
        await sleepMs(1e3);
        if (!isCurrent()) {
          return;
        }
        try {
          const st = await oauthStatus(active.integrationID, active.attemptID, this.deps.workspaceDir);
          if (st.status !== "pending") {
            break;
          }
        } catch {
          break;
        }
      }
    } catch (err) {
      if (!isCurrent()) {
        return;
      }
      this.deps.post({ type: "oauthState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "failed", message: formatError(err) });
      return;
    }
    if (!isCurrent()) {
      return;
    }
    this.oauthAttempt = void 0;
    this.deps.post({ type: "oauthState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "done" });
    await this.deps.onAuthChanged();
  }
  async cancelOauth(silent = false) {
    const active = this.oauthAttempt;
    this.oauthAttempt = void 0;
    if (!active) {
      return;
    }
    try {
      await oauthCancel(active.integrationID, active.attemptID, this.deps.workspaceDir);
    } catch {
    }
    if (!silent) {
      this.deps.post({ type: "oauthState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "cancelled" });
    }
  }
  async startCommand(integrationID, methodID) {
    await this.cancelCommand(true);
    try {
      const attempt = await commandConnect(
        integrationID,
        methodID,
        void 0,
        this.deps.workspaceDir
      );
      this.cmdAttempt = { integrationID, attemptID: attempt.attemptID };
      this.deps.post({ type: "cmdState", integrationID, attemptID: attempt.attemptID, phase: "running", message: "Starting command\u2026" });
      void this.pollCommand();
    } catch (err) {
      this.deps.post({ type: "cmdState", integrationID, phase: "failed", message: formatError(err) });
    }
  }
  async pollCommand() {
    const active = this.cmdAttempt;
    if (!active) {
      return;
    }
    const isCurrent = () => this.cmdAttempt?.attemptID === active.attemptID;
    const postRunning = (message) => {
      this.deps.post({ type: "cmdState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "running", message });
    };
    let terminal;
    try {
      terminal = await pollAttemptLoop({
        maxRounds: 300,
        intervalMs: 1e3,
        isCurrent,
        fetchStatus: () => commandStatus(active.integrationID, active.attemptID, this.deps.workspaceDir),
        onProgress: (st) => {
          if (st.status === "pending" && st.message) {
            postRunning(st.message);
          }
        }
      });
    } catch (err) {
      this.cmdAttempt = void 0;
      this.deps.post({ type: "cmdState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "failed", message: formatError(err) });
      return;
    }
    if (!isCurrent()) {
      return;
    }
    if (!terminal) {
      return;
    }
    if (terminal.status === "complete") {
      this.cmdAttempt = void 0;
      this.deps.post({ type: "cmdState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "done" });
      await this.deps.onAuthChanged();
      return;
    }
    this.cmdAttempt = void 0;
    this.deps.post({
      type: "cmdState",
      integrationID: active.integrationID,
      attemptID: active.attemptID,
      phase: terminal.status,
      message: terminal.status === "failed" ? terminal.message : "Command expired, start over."
    });
  }
  async cancelCommand(silent = false) {
    const active = this.cmdAttempt;
    this.cmdAttempt = void 0;
    if (!active) {
      return;
    }
    try {
      await commandCancel(active.integrationID, active.attemptID, this.deps.workspaceDir);
    } catch {
    }
    if (!silent) {
      this.deps.post({ type: "cmdState", integrationID: active.integrationID, attemptID: active.attemptID, phase: "cancelled" });
    }
  }
};

// src/dictation/recorder.ts
import { spawn as spawn6 } from "child_process";
import * as fs5 from "fs";
import * as os3 from "os";
import * as path6 from "path";

// src/dictation/recordScript.ts
var RECORDER_SCRIPT = `
param(
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$MaxSeconds = 600,
  [int]$SampleRate = 16000,
  [int]$Device = -1,
  [string]$StopFile = ""
)

$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

public static class WinMic
{
    const int WAVE_MAPPER = -1;
    const int WAVE_FORMAT_PCM = 1;
    const int CALLBACK_NULL = 0;
    const int WHDR_DONE = 0x00000001;

    [StructLayout(LayoutKind.Sequential)]
    struct WAVEFORMATEX
    {
        public ushort wFormatTag;
        public ushort nChannels;
        public uint nSamplesPerSec;
        public uint nAvgBytesPerSec;
        public ushort nBlockAlign;
        public ushort wBitsPerSample;
        public ushort cbSize;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct WAVEHDR
    {
        public IntPtr lpData;
        public uint dwBufferLength;
        public uint dwBytesRecorded;
        public IntPtr dwUser;
        public uint dwFlags;
        public uint dwLoops;
        public IntPtr lpNext;
        public IntPtr reserved;
    }

    [DllImport("winmm.dll")] static extern int waveInGetNumDevs();
    [DllImport("winmm.dll")] static extern int waveInOpen(out IntPtr hwi, int device, ref WAVEFORMATEX fmt, IntPtr callback, IntPtr inst, int flags);
    [DllImport("winmm.dll")] static extern int waveInPrepareHeader(IntPtr hwi, IntPtr hdr, int size);
    [DllImport("winmm.dll")] static extern int waveInUnprepareHeader(IntPtr hwi, IntPtr hdr, int size);
    [DllImport("winmm.dll")] static extern int waveInAddBuffer(IntPtr hwi, IntPtr hdr, int size);
    [DllImport("winmm.dll")] static extern int waveInStart(IntPtr hwi);
    [DllImport("winmm.dll")] static extern int waveInStop(IntPtr hwi);
    [DllImport("winmm.dll")] static extern int waveInReset(IntPtr hwi);
    [DllImport("winmm.dll")] static extern int waveInClose(IntPtr hwi);
    [DllImport("winmm.dll")] static extern int waveInGetErrorText(int code, System.Text.StringBuilder text, int len);

    static string Err(int code)
    {
        var sb = new System.Text.StringBuilder(256);
        waveInGetErrorText(code, sb, 256);
        return code + " " + sb.ToString();
    }

    public static void Record(string path, int maxSeconds, int sampleRate, int device, string stopFile)
    {
        int count = waveInGetNumDevs();
        if (count == 0) throw new Exception("no capture devices");
        int index = device >= 0 && device < count ? device : WAVE_MAPPER;

        var fmt = new WAVEFORMATEX
        {
            wFormatTag = WAVE_FORMAT_PCM,
            nChannels = 1,
            nSamplesPerSec = (uint)sampleRate,
            wBitsPerSample = 16,
            nBlockAlign = 2,
            nAvgBytesPerSec = (uint)(sampleRate * 2),
            cbSize = 0
        };

        IntPtr hwi;
        int rc = waveInOpen(out hwi, index, ref fmt, IntPtr.Zero, IntPtr.Zero, CALLBACK_NULL);
        if (rc != 0) throw new Exception("waveInOpen failed: " + Err(rc));

        // One big buffer: no ordering juggling between chunks, a stop just reads
        // dwBytesRecorded. Capacity caps a single dictation at maxSeconds.
        int capacity = sampleRate * 2 * maxSeconds;
        IntPtr data = Marshal.AllocHGlobal(capacity);
        IntPtr hdrPtr = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(WAVEHDR)));
        var hdr = new WAVEHDR
        {
            lpData = data,
            dwBufferLength = (uint)capacity,
            dwBytesRecorded = 0,
            dwUser = IntPtr.Zero,
            dwFlags = 0,
            dwLoops = 0,
            lpNext = IntPtr.Zero,
            reserved = IntPtr.Zero
        };
        Marshal.StructureToPtr(hdr, hdrPtr, false);

        rc = waveInPrepareHeader(hwi, hdrPtr, Marshal.SizeOf(typeof(WAVEHDR)));
        if (rc != 0) { Marshal.FreeHGlobal(data); Marshal.FreeHGlobal(hdrPtr); throw new Exception("prepare failed: " + Err(rc)); }
        rc = waveInAddBuffer(hwi, hdrPtr, Marshal.SizeOf(typeof(WAVEHDR)));
        if (rc != 0) { Marshal.FreeHGlobal(data); Marshal.FreeHGlobal(hdrPtr); throw new Exception("addBuffer failed: " + Err(rc)); }
        rc = waveInStart(hwi);
        if (rc != 0) { Marshal.FreeHGlobal(data); Marshal.FreeHGlobal(hdrPtr); throw new Exception("start failed: " + Err(rc)); }

        var deadline = DateTime.UtcNow.AddSeconds(maxSeconds);
        while (DateTime.UtcNow < deadline)
        {
            Thread.Sleep(100);
            var cur = (WAVEHDR)Marshal.PtrToStructure(hdrPtr, typeof(WAVEHDR));
            if ((cur.dwFlags & WHDR_DONE) != 0) break;
            if (!string.IsNullOrEmpty(stopFile) && File.Exists(stopFile)) break;
        }

        waveInStop(hwi);
        waveInReset(hwi);
        var final = (WAVEHDR)Marshal.PtrToStructure(hdrPtr, typeof(WAVEHDR));
        int recorded = (int)final.dwBytesRecorded;
        waveInUnprepareHeader(hwi, hdrPtr, Marshal.SizeOf(typeof(WAVEHDR)));
        waveInClose(hwi);

        var bytes = new byte[recorded];
        if (recorded > 0) Marshal.Copy(data, bytes, 0, recorded);
        Marshal.FreeHGlobal(data);
        Marshal.FreeHGlobal(hdrPtr);

        using (var fs = new FileStream(path, FileMode.Create, FileAccess.Write))
        using (var bw = new BinaryWriter(fs))
        {
            bw.Write(new[] { 'R', 'I', 'F', 'F' });
            bw.Write(36 + bytes.Length);
            bw.Write(new[] { 'W', 'A', 'V', 'E' });
            bw.Write(new[] { 'f', 'm', 't', ' ' });
            bw.Write(16);
            bw.Write((ushort)WAVE_FORMAT_PCM);
            bw.Write((ushort)1);
            bw.Write((uint)sampleRate);
            bw.Write((uint)(sampleRate * 2));
            bw.Write((ushort)2);
            bw.Write((ushort)16);
            bw.Write(new[] { 'd', 'a', 't', 'a' });
            bw.Write(bytes.Length);
            bw.Write(bytes);
        }
    }
}
'@

try {
  [WinMic]::Record($Out, $MaxSeconds, $SampleRate, $Device, $StopFile)
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
`;

// src/dictation/wav.ts
var SILENT_PEAK = 8;
function wavInfo(bytes) {
  if (bytes.length < 44) {
    return void 0;
  }
  if (!tag(bytes, 0, "RIFF") || !tag(bytes, 8, "WAVE")) {
    return void 0;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let fmt;
  let dataOffset = -1;
  let dataSize = 0;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
    const size = view.getUint32(offset + 4, true);
    const body = offset + 8;
    if (id === "fmt " && body + 16 <= bytes.length) {
      fmt = {
        channels: view.getUint16(body + 2, true),
        sampleRate: view.getUint32(body + 4, true),
        bitsPerSample: view.getUint16(body + 14, true)
      };
    } else if (id === "data") {
      dataOffset = body;
      dataSize = Math.min(size, bytes.length - body);
      break;
    }
    offset = body + size + size % 2;
  }
  if (!fmt || dataOffset < 0 || !fmt.sampleRate || !fmt.channels) {
    return void 0;
  }
  const blockAlign = fmt.bitsPerSample / 8 * fmt.channels;
  const durationMs = blockAlign > 0 ? Math.round(dataSize / (fmt.sampleRate * blockAlign) * 1e3) : 0;
  return {
    sampleRate: fmt.sampleRate,
    channels: fmt.channels,
    bitsPerSample: fmt.bitsPerSample,
    durationMs,
    peak: peakOf(bytes, dataOffset, dataSize, fmt.bitsPerSample)
  };
}
function peakOf(bytes, offset, size, bitsPerSample) {
  const end = offset + size;
  if (bitsPerSample === 16) {
    let peak = 0;
    for (let i = offset; i + 1 < end; i += 2) {
      const value = (bytes[i] | bytes[i + 1] << 8) << 16 >> 16;
      const magnitude = value < 0 ? -value : value;
      if (magnitude > peak) {
        peak = magnitude;
      }
    }
    return peak;
  }
  if (bitsPerSample === 8) {
    let peak = 0;
    for (let i = offset; i < end; i += 1) {
      const magnitude = Math.abs(bytes[i] - 128);
      if (magnitude > peak) {
        peak = magnitude;
      }
    }
    return peak;
  }
  return 0;
}
function tag(bytes, offset, expected) {
  if (offset + expected.length > bytes.length) {
    return false;
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[offset + i] !== expected.charCodeAt(i)) {
      return false;
    }
  }
  return true;
}

// src/dictation/recorder.ts
var DICTATION_MAX_SECONDS = 600;
var DICTATION_MIN_MS = 300;
var READY_MS = 900;
var STOP_TIMEOUT_MS = 15e3;
function sleep3(ms) {
  return new Promise((resolve5) => setTimeout(resolve5, ms));
}
var DictationRecorder = class {
  proc;
  exit;
  exitCode;
  wavPath;
  stopPath;
  scriptPath;
  startedAt = 0;
  stderr = "";
  get active() {
    return this.proc !== void 0;
  }
  async start(options = {}) {
    if (process.platform !== "win32") {
      throw new Error("\u0413\u043E\u043B\u043E\u0441\u043E\u0432\u043E\u0439 \u0432\u0432\u043E\u0434 \u043F\u043E\u043A\u0430 \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430 Windows.");
    }
    if (this.proc) {
      throw new Error("\u0417\u0430\u043F\u0438\u0441\u044C \u0443\u0436\u0435 \u0438\u0434\u0451\u0442.");
    }
    const script = await this.ensureScript();
    const stamp = `${Date.now().toString(36)}-${Math.floor(Math.random() * 65535).toString(16)}`;
    const dir = path6.dirname(script);
    this.wavPath = path6.join(dir, `voice-${stamp}.wav`);
    this.stopPath = path6.join(dir, `voice-${stamp}.stop`);
    this.stderr = "";
    this.exitCode = void 0;
    await fs5.promises.rm(this.stopPath, { force: true });
    const args = [
      "-NoProfile",
      "-NonInteractive",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      script,
      "-Out",
      this.wavPath,
      "-MaxSeconds",
      String(options.maxSeconds ?? DICTATION_MAX_SECONDS),
      "-StopFile",
      this.stopPath
    ];
    if (typeof options.device === "number" && options.device >= 0) {
      args.push("-Device", String(options.device));
    }
    const proc = spawn6(powershellPath(), args, { windowsHide: true });
    this.proc = proc;
    this.startedAt = Date.now();
    proc.stderr?.on("data", (chunk) => {
      this.stderr = (this.stderr + chunk.toString()).slice(-500);
    });
    this.exit = new Promise((resolve5) => {
      proc.on("error", (err) => {
        this.stderr = `${this.stderr}
${err.message}`;
      });
      proc.on("exit", (code) => {
        this.exitCode = code;
        this.proc = void 0;
        resolve5(code);
      });
    });
    await sleep3(READY_MS);
    if (this.proc === void 0) {
      await this.cleanupFiles();
      throw new Error(this.explainExit());
    }
  }
  /** Stops the take and returns the captured audio. `undefined` when idle. */
  async stop() {
    if (!this.proc || !this.wavPath || !this.stopPath) {
      return void 0;
    }
    await fs5.promises.writeFile(this.stopPath, "1");
    const finished = await Promise.race([
      this.exit?.then(() => true) ?? Promise.resolve(true),
      sleep3(STOP_TIMEOUT_MS).then(() => false)
    ]);
    if (!finished && this.proc) {
      this.proc.kill();
      await this.exit;
    }
    const elapsed = Date.now() - this.startedAt;
    const wavPath = this.wavPath;
    let buffer;
    try {
      buffer = await fs5.promises.readFile(wavPath);
    } catch {
      await this.cleanupFiles();
      throw new Error(`\u0420\u0435\u043A\u043E\u0440\u0434\u0435\u0440 \u043D\u0435 \u043E\u0442\u0434\u0430\u043B \u0444\u0430\u0439\u043B. ${this.stderr}`.trim());
    }
    await this.cleanupFiles();
    if (this.exitCode !== void 0 && this.exitCode !== 0) {
      throw new Error(this.explainExit());
    }
    const info = wavInfo(buffer);
    const durationMs = info?.durationMs ?? elapsed;
    if (durationMs < DICTATION_MIN_MS) {
      throw new Error("\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043A\u043E\u0440\u043E\u0442\u043A\u0430\u044F \u0437\u0430\u043F\u0438\u0441\u044C \u2014 \u043D\u0430\u0436\u043C\u0438 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D, \u0441\u043A\u0430\u0436\u0438 \u0444\u0440\u0430\u0437\u0443 \u0438 \u043D\u0430\u0436\u043C\u0438 \u0435\u0449\u0451 \u0440\u0430\u0437.");
    }
    return {
      buffer,
      durationMs,
      peak: info?.peak ?? 0,
      silent: (info?.peak ?? 0) <= SILENT_PEAK
    };
  }
  /** Kills the recorder without producing an attachment (panel closed, reload). */
  cancel() {
    this.proc?.kill();
    this.proc = void 0;
    void this.cleanupFiles();
  }
  explainExit() {
    const detail = this.stderr.trim();
    if (detail.includes("no capture devices")) {
      return "Windows \u043D\u0435 \u0432\u0438\u0434\u0438\u0442 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0430. \u041F\u0440\u043E\u0432\u0435\u0440\u044C \u043F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u0437\u0432\u0443\u043A\u0430.";
    }
    if (detail.includes("waveInOpen failed")) {
      return `\u041D\u0435 \u0441\u043C\u043E\u0433 \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D: ${detail}`;
    }
    return detail ? `\u0420\u0435\u043A\u043E\u0440\u0434\u0435\u0440 \u0443\u043F\u0430\u043B: ${detail}` : "\u0420\u0435\u043A\u043E\u0440\u0434\u0435\u0440 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0441\u044F \u0441\u0440\u0430\u0437\u0443 \u043F\u043E\u0441\u043B\u0435 \u0441\u0442\u0430\u0440\u0442\u0430. \u041F\u043E\u0445\u043E\u0436\u0435, \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.";
  }
  async ensureScript() {
    if (this.scriptPath && fs5.existsSync(this.scriptPath)) {
      return this.scriptPath;
    }
    const dir = path6.join(os3.tmpdir(), "opencode-gui-dictation");
    await fs5.promises.mkdir(dir, { recursive: true });
    await sweepStaleTakes(dir);
    const script = path6.join(dir, "record-voice.ps1");
    await fs5.promises.writeFile(script, Buffer.from(RECORDER_SCRIPT, "utf8"));
    this.scriptPath = script;
    return script;
  }
  async cleanupFiles() {
    const files = [this.wavPath, this.stopPath].filter((f) => typeof f === "string");
    this.wavPath = void 0;
    this.stopPath = void 0;
    await Promise.all(files.map((file) => fs5.promises.rm(file, { force: true }).catch(() => void 0)));
  }
};
function powershellPath() {
  const root = process.env.SystemRoot ?? "C:\\Windows";
  const candidate = path6.join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  return fs5.existsSync(candidate) ? candidate : "powershell.exe";
}
async function sweepStaleTakes(dir) {
  const cutoff = Date.now() - 36e5;
  try {
    const entries = await fs5.promises.readdir(dir);
    await Promise.all(entries.filter((name) => name.startsWith("voice-")).map(async (name) => {
      const file = path6.join(dir, name);
      try {
        const stat = await fs5.promises.stat(file);
        if (stat.mtimeMs < cutoff) {
          await fs5.promises.rm(file, { force: true });
        }
      } catch {
      }
    }));
  } catch {
  }
}

// src/handlers/auth.ts
import * as vscode3 from "vscode";
var BALANCE_CACHE_MS = 6e4;
var balanceCache = /* @__PURE__ */ new Map();
var authHandlers = {
  async connectKey(ctx, msg) {
    const { integrationID, answer } = msg;
    const key = cleanKey(msg.key);
    if (typeof integrationID !== "string" || key === void 0) {
      ctx.post({ type: "error", message: "\u0412\u0441\u0442\u0430\u0432\u044C \u043A\u043B\u044E\u0447 \u2014 \u043F\u0443\u0441\u0442\u044B\u043C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u043D\u0435\u0447\u0435\u0433\u043E." });
      return;
    }
    if (!isOptionalFormAnswer(answer)) {
      ctx.post({ type: "error", message: "Bad key form answer." });
      return;
    }
    try {
      await connectKey({
        integrationID,
        key,
        ...answer ? { answer } : {},
        ...ctx.workspaceDir ? { directory: ctx.workspaceDir } : {}
      });
      ctx.post({ type: "authDone", integrationID, method: "key" });
    } catch (err) {
      ctx.post({ type: "error", message: `Key connect failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshAuthCatalogs();
  },
  async oauthStart(ctx, msg) {
    const { integrationID, methodID, answer } = msg;
    if (typeof integrationID !== "string" || typeof methodID !== "string") {
      return;
    }
    if (!isOptionalFormAnswer(answer)) {
      ctx.post({ type: "error", message: "Bad oauth form answer." });
      return;
    }
    await ctx.auth.startOauth(integrationID, methodID, answer);
  },
  async oauthCode(ctx, msg) {
    const { code } = msg;
    await ctx.auth.completeOauth(typeof code === "string" ? code : void 0);
  },
  async oauthCancel(ctx) {
    await ctx.auth.cancelOauth();
  },
  async cmdStart(ctx, msg) {
    const { integrationID, methodID } = msg;
    if (typeof integrationID !== "string" || typeof methodID !== "string") {
      return;
    }
    await ctx.auth.startCommand(integrationID, methodID);
  },
  async cmdCancel(ctx) {
    await ctx.auth.cancelCommand();
  },
  async credRemove(ctx, msg) {
    const { credentialID, label } = msg;
    if (typeof credentialID !== "string" || !credentialID) {
      return;
    }
    const answer = await vscode3.window.showWarningMessage(
      `Disconnect "${typeof label === "string" && label ? label : credentialID}"? Models behind it stop working until you reconnect.`,
      { modal: true },
      "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C"
    );
    if (answer !== "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C") {
      return;
    }
    try {
      await removeCredential(credentialID);
    } catch (err) {
      ctx.post({ type: "error", message: `Disconnect failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshAuthCatalogs();
  },
  async credActivate(ctx, msg) {
    const { credentialID } = msg;
    if (typeof credentialID !== "string" || !credentialID) {
      return;
    }
    try {
      await activateCredential(credentialID);
    } catch (err) {
      ctx.post({ type: "error", message: `Activate failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshProviders();
  },
  async credRename(ctx, msg) {
    const { credentialID } = msg;
    const label = cleanLabel(msg.label);
    if (typeof credentialID !== "string" || label === void 0) {
      return;
    }
    try {
      await renameCredential(credentialID, label);
    } catch (err) {
      ctx.post({ type: "error", message: `Rename failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshProviders();
  },
  /**
   * Balance for one key, on demand: the panel posts this on click and nothing
   * polls afterwards. The key comes from the server's own store, is handed to
   * exactly one fetch, and is never posted back — the webview only ever sees
   * the figure or a short reason.
   */
  async balanceCheck(ctx, msg) {
    const { integrationID, credentialID } = msg;
    if (typeof integrationID !== "string" || !integrationID) {
      return;
    }
    const wanted = typeof credentialID === "string" && credentialID ? credentialID : void 0;
    let picked;
    try {
      const rows = await listCredentials();
      picked = pickCredential(rows, { ...wanted ? { credentialID: wanted } : {}, integrationID });
    } catch (err) {
      ctx.post({
        type: "balance",
        integrationID,
        credentialID: wanted ?? "",
        state: "error",
        message: `\u041D\u0435 \u0441\u043C\u043E\u0433 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 \u043A\u043B\u044E\u0447\u0435\u0439: ${formatError(err)}`
      });
      return;
    }
    if (!picked) {
      ctx.post({
        type: "balance",
        integrationID,
        credentialID: wanted ?? "",
        state: "error",
        message: "\u0423 \u044D\u0442\u043E\u0433\u043E \u043A\u043B\u044E\u0447\u0430 \u043D\u0435\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u043E\u0433\u043E \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u2014 \u043F\u0435\u0440\u0435\u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438 \u0435\u0433\u043E."
      });
      return;
    }
    const probe = await probeBalance(integrationID, picked.key);
    ctx.post({ type: "balance", ...balanceView(integrationID, picked, probe) });
  },
  /**
   * Everything the panel needs the moment it opens: one probe per provider we
   * know how to ask, for the key that is live right now. No timers — the panel
   * opening is the trigger — and a short in-memory TTL so flipping the panel
   * open and shut does not hammer the provider.
   */
  async balanceAll(ctx) {
    let rows;
    try {
      rows = await listCredentials();
    } catch {
      return;
    }
    const now = Date.now();
    const stale = /* @__PURE__ */ new Set();
    const fromCache = [];
    for (const integrationID of supportedBalanceProviders()) {
      const picked = pickCredential(rows, { integrationID });
      if (!picked) {
        continue;
      }
      const hit = balanceCache.get(picked.id);
      if (hit && now - hit.at < BALANCE_CACHE_MS) {
        fromCache.push(hit.view);
        continue;
      }
      stale.add(integrationID);
    }
    if (stale.size === 0) {
      ctx.post({ type: "balances", items: fromCache });
      return;
    }
    const fresh = await probeAll(rows, fetch, () => now, stale);
    for (const view of fresh) {
      balanceCache.set(view.credentialID, { view, at: now });
    }
    ctx.post({ type: "balances", items: [...fromCache, ...fresh] });
  },
  async wellknownAdd(ctx, msg) {
    const { url } = msg;
    if (!isSafeExternalUrl(typeof url === "string" ? url.trim() : url)) {
      ctx.post({ type: "error", message: "\u041D\u0443\u0436\u0435\u043D https-URL well-known endpoint." });
      return;
    }
    try {
      await wellknownAdd(url.trim(), ctx.workspaceDir);
    } catch (err) {
      ctx.post({ type: "error", message: `Well-known add failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshProviders();
  },
  async openUrl(ctx, msg) {
    const { url } = msg;
    if (!isSafeExternalUrl(url)) {
      return;
    }
    await vscode3.env.openExternal(vscode3.Uri.parse(url));
  }
};

// src/handlers/catalogs.ts
var catalogHandlers = {
  async switchModel(ctx, msg) {
    const { providerID, id } = msg;
    if (typeof providerID !== "string" || typeof id !== "string") {
      return;
    }
    await ctx.rememberModel({ providerID, id });
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      ctx.post({
        type: "sessionModel",
        sessionID: null,
        model: { providerID, id },
        agent: ctx.storedAgent() ?? null
      });
      return;
    }
    try {
      await switchSessionModel(sessionID, providerID, id);
    } catch (err) {
      ctx.post({ type: "error", message: `Model switch failed: ${formatError(err)}` });
    }
    await ctx.refreshSessionModel();
    await ctx.refreshSessions();
  },
  async switchAgent(ctx, msg) {
    const { agent } = msg;
    if (typeof agent !== "string" || !agent) {
      return;
    }
    await ctx.rememberAgent(agent);
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      ctx.post({
        type: "sessionModel",
        sessionID: null,
        model: ctx.storedModel() ?? null,
        agent
      });
      return;
    }
    try {
      await switchSessionAgent(sessionID, agent);
    } catch (err) {
      ctx.post({ type: "error", message: `Agent switch failed: ${formatError(err)}` });
    }
    await ctx.refreshSessionModel();
  },
  async listCatalogs(ctx) {
    await ctx.sendCatalogs();
  },
  async listProviders(ctx) {
    await ctx.refreshProviders();
  },
  async refreshCatalogs(ctx) {
    await ctx.refreshAuthCatalogs();
  }
};

// src/handlers/chat.ts
var chatHandlers = {
  async send(ctx, msg) {
    const dir = ctx.workspaceDir;
    if (!dir) {
      ctx.post({ type: "error", message: "Open a folder first." });
      return;
    }
    const text = cleanText(msg.text ?? "");
    if (text === void 0) {
      ctx.post({ type: "error", message: "\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435 (\u043B\u0438\u043C\u0438\u0442 ~200 \u0442\u044B\u0441. \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432)." });
      return;
    }
    const rawFiles = Array.isArray(msg.files) ? msg.files.filter((f) => typeof f.uri === "string" && f.uri).map((f) => ({ uri: f.uri, name: typeof f.name === "string" ? f.name : void 0 })) : void 0;
    const files = rawFiles?.filter((f) => fileUriInsideWorkspace(f.uri, dir));
    if (rawFiles && files && files.length < rawFiles.length) {
      ctx.post({ type: "error", message: "\u0412\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0432\u043D\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0439 \u043F\u0430\u043F\u043A\u0438 \u043E\u0442\u043A\u043B\u043E\u043D\u0435\u043D\u043E." });
    }
    if (!text.trim() && (!files || files.length === 0)) {
      return;
    }
    if (!ctx.sessionID) {
      const created = await ctx.createSessionWithStoredPrefs();
      ctx.sessionID = created;
      ctx.post({ type: "sessionSelected", sessionID: created });
      await ctx.refreshSessions();
      await ctx.refreshSessionModel();
    }
    const id = ctx.sessionID;
    ctx.post({ type: "execution", state: "started", sessionID: id });
    if (voiceAnswersEnabled()) {
      await setSessionInstruction(id, VOICE_INSTRUCTION_KEY, VOICE_INSTRUCTION).catch(() => void 0);
    }
    try {
      await sendPrompt(id, text, files);
      ctx.post({ type: "promptAccepted", sessionID: id });
    } catch (err) {
      ctx.post({ type: "error", message: `Prompt failed: ${formatError(err)}` });
      ctx.post({ type: "execution", state: "failed", sessionID: id });
      return;
    }
    await ctx.refreshCurrent();
  },
  async stop(ctx) {
    const id = ctx.sessionID;
    if (!id) {
      return;
    }
    try {
      await interruptSession(id);
    } catch (err) {
      ctx.post({ type: "error", message: `Interrupt failed: ${formatError(err)}` });
    }
  },
  async checkDelivery(ctx, msg) {
    const { clientID, text } = msg;
    const sessionID = ctx.sessionID;
    if (typeof clientID !== "string" || typeof text !== "string" || !sessionID) {
      return;
    }
    try {
      const messages = await listMessages(sessionID);
      const needle = text.trim();
      const delivered = needle ? messages.some((m) => m.type === "user" && m.text.trim() === needle) : messages.some((m) => m.type === "user");
      ctx.post({ type: "delivery", clientID, delivered });
    } catch (err) {
      ctx.post({ type: "delivery", clientID, delivered: false, error: formatError(err) });
    }
  }
};

// src/handlers/dictation.ts
import * as vscode4 from "vscode";

// src/dictation/cleanup.ts
var CLEANUP_TIMEOUT_MS = 1e4;
async function cleanupText(text) {
  const source = text.trim();
  if (!source) {
    return "";
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLEANUP_TIMEOUT_MS);
  try {
    const response = await fetch(serviceUrl("/cleanup"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: source }),
      signal: controller.signal
    });
    if (!response.ok) {
      return source;
    }
    const body = await response.json();
    const cleaned = typeof body.text === "string" ? body.text.trim() : "";
    return cleaned || source;
  } catch {
    return source;
  } finally {
    clearTimeout(timer);
  }
}

// src/dictation/format.ts
var INTERJECTION = /(^|[\s,.;:!?…—–-])(?:э{2,}|э{1,}|эм+|мм+|м{3,}|а{2,}|uh+|um+|erm?|hmm+)(?=$|[\s,.;:!?…—–-])/giu;
var LEADING_FILLER = /(^|[.!?…]\s+)\s*(?:ну|короче|значит|типа|как\s+бы|в\s+общем)\s*,\s*/giu;
var INNER_FILLER = /([,;:])\s*(?:ну|короче|значит|типа|как\s+бы|в\s+общем)\s*,/giu;
var STUTTER = /(?<![\p{L}\p{N}])(\p{L}{1,12})([,\s]+\1(?![\p{L}\p{N}]))+/gu;
var TERMS = [
  [/(?<![\p{L}])битрикс(?:24)?(?![\p{L}])/giu, "\u0411\u0438\u0442\u0440\u0438\u043A\u0441"],
  [/(?<![\p{L}])(?:гитхаб|github)(?![\p{L}])/giu, "GitHub"],
  [/(?<![\p{L}])(?:докер|docker)(?![\p{L}])/giu, "Docker"],
  [/(?<![\p{L}])(?:питон|python)(?![\p{L}])/giu, "Python"],
  [/(?<![\p{L}])(?:джаваскрипт|javascript)(?![\p{L}])/giu, "JavaScript"],
  [/(?<![\p{L}])(?:тайпскрипт|typescript)(?![\p{L}])/giu, "TypeScript"],
  [/(?<![\p{L}])гигаам(?![\p{L}])/giu, "GigaAM"],
  [/(?<![\p{L}])звену(?![\p{L}])/giu, "Zveno"],
  [/(?<![\p{L}])обсидиан(?![\p{L}])/giu, "Obsidian"],
  [/(?<![\p{L}])опенкод(?![\p{L}])/giu, "OpenCode"]
];
function collapseStutter(text) {
  let current = text;
  for (let i = 0; i < 4; i += 1) {
    const next = current.replace(STUTTER, "$1");
    if (next === current) {
      return current;
    }
    current = next;
  }
  return current;
}
function capitalizeSentences(text) {
  return text.replace(
    /(^|[.!?…]\s+)(\p{Ll})/gu,
    (_match, lead, letter) => lead + letter.toUpperCase()
  );
}
function normalizePunctuation(text) {
  let out = text.replace(/\s+/g, " ");
  out = out.replace(/\s+([,.;:!?…])/g, "$1");
  out = out.replace(/([,;:!?…])(?=[\p{L}\p{N}])/gu, "$1 ");
  out = out.replace(/([,;:])(?:\s*\1)+/g, "$1");
  out = out.replace(/([.!?…]){2,}/g, "$1");
  out = out.replace(/^[\s,.–—-]+/u, "");
  return out.trim();
}
function stripLeadingFillers(text) {
  let current = text;
  for (let i = 0; i < 4; i += 1) {
    const next = current.replace(LEADING_FILLER, "$1").replace(/^[\s,.–—-]+/u, "");
    if (next === current) {
      return current;
    }
    current = next;
  }
  return current;
}
function formatDictation(raw) {
  if (!raw.trim()) {
    return "";
  }
  let text = raw.replace(/\s+/g, " ").trim();
  text = text.replace(INTERJECTION, "$1");
  text = stripLeadingFillers(text);
  text = text.replace(INNER_FILLER, "$1");
  text = collapseStutter(text);
  for (const [pattern, replacement] of TERMS) {
    text = text.replace(pattern, replacement);
  }
  text = normalizePunctuation(text);
  if (!text) {
    return "";
  }
  return capitalizeSentences(text);
}

// src/handlers/dictation.ts
function dictationLanguage() {
  const value = vscode4.workspace.getConfiguration("opencode-gui").get("dictationLanguage");
  return typeof value === "string" && value.trim() ? value.trim() : "ru";
}
var dictationHandlers = {
  async startRecording(ctx) {
    if (!ctx.workspaceDir) {
      ctx.post({ type: "recording", state: "failed", message: "Open a folder first." });
      return;
    }
    try {
      if (serviceDir(ctx.workspaceDir)) {
        prepareService(ctx.workspaceDir);
      } else {
        await ensureInstalledInteractive();
      }
      await ctx.dictation.start();
      ctx.post({ type: "recording", state: "started", startedAt: Date.now() });
    } catch (err) {
      ctx.post({ type: "recording", state: "failed", message: formatError(err) });
    }
  },
  async stopRecording(ctx) {
    if (!ctx.dictation.active) {
      ctx.post({ type: "recording", state: "failed", message: "\u0417\u0430\u043F\u0438\u0441\u044C \u0443\u0436\u0435 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430." });
      return;
    }
    ctx.post({ type: "recording", state: "stopping" });
    try {
      const result = await ctx.dictation.stop();
      if (!result) {
        ctx.post({ type: "recording", state: "failed", message: "\u0417\u0430\u043F\u0438\u0441\u044C \u043D\u0435 \u0443\u0434\u0430\u043B\u0430\u0441\u044C." });
        return;
      }
      if (result.silent) {
        ctx.post({ type: "recording", state: "stopped" });
        ctx.post({ type: "error", message: "\u0412 \u0437\u0430\u043F\u0438\u0441\u0438 \u0442\u0438\u0448\u0438\u043D\u0430: \u043F\u043E\u0445\u043E\u0436\u0435, \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D \u0438\u043B\u0438 \u0437\u0430\u043C\u044C\u044E\u0447\u0435\u043D \u0432 Windows." });
        return;
      }
      ctx.post({ type: "recording", state: "transcribing" });
      const take = await transcribeTake(result.buffer, dictationLanguage(), ctx.workspaceDir);
      const formatted = formatDictation(take.text);
      const text = formatted ? await cleanupText(formatted) : "";
      ctx.post({ type: "recording", state: "stopped" });
      if (!text) {
        ctx.post({ type: "error", message: "\u041D\u0435 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043B \u0440\u0435\u0447\u044C \u2014 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439 \u0435\u0449\u0451 \u0440\u0430\u0437, \u0431\u043B\u0438\u0436\u0435 \u043A \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D\u0443." });
        return;
      }
      ctx.post({ type: "dictationText", text });
    } catch (err) {
      ctx.post({ type: "recording", state: "failed", message: formatError(err) });
    }
  }
};

// src/handlers/diffs.ts
var diffHandlers = {
  async getDiff(ctx) {
    await ctx.refreshDiff();
  },
  async openSessionDiff(ctx, msg) {
    if (typeof msg.file === "string") {
      await ctx.openSessionDiff(msg.file);
    }
  },
  async acceptDiff(ctx) {
    ctx.post({ type: "diffResolved", decision: "accepted", sessionID: ctx.sessionID });
    await ctx.refreshDiff();
  },
  async rejectDiff(ctx) {
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      return;
    }
    try {
      const messages = await listMessages(sessionID);
      let lastUser;
      for (const m of messages) {
        if (m.type === "user") {
          lastUser = m;
        }
      }
      if (!lastUser) {
        throw new Error("No user message to revert to.");
      }
      await stageRevert(sessionID, lastUser.id);
      await commitRevert(sessionID);
      ctx.forgetPreview(sessionID);
      ctx.post({ type: "diffResolved", decision: "rejected", sessionID });
    } catch (err) {
      ctx.post({ type: "error", message: `Revert failed: ${formatError(err)}` });
    }
    await ctx.refreshDiff();
    await ctx.refreshCurrent();
  }
};

// src/handlers/files.ts
import * as fs6 from "fs";
import * as path8 from "path";
import * as vscode5 from "vscode";

// src/openPath.ts
import * as path7 from "path";
var MAX_REF_CHARS = 2048;
function sameOrInside(target, root) {
  const win = process.platform === "win32";
  const t = win ? target.toLowerCase() : target;
  const r = win ? root.toLowerCase() : root;
  return t === r || t.startsWith(r + path7.sep);
}
async function resolveOpenTarget(raw, workspaceDir, deps) {
  const ref = typeof raw === "string" ? raw.trim() : "";
  if (!ref || ref.length > MAX_REF_CHARS || ref.includes("\0")) {
    return void 0;
  }
  if (!workspaceDir) {
    return void 0;
  }
  const root = path7.resolve(workspaceDir);
  const probe = (target) => {
    if (!sameOrInside(target, root)) {
      return void 0;
    }
    if (!deps.exists(target)) {
      return void 0;
    }
    return { kind: deps.isDirectory(target) ? "directory" : "file", path: target };
  };
  const direct = path7.isAbsolute(ref) ? path7.normalize(ref) : path7.resolve(root, ref);
  const hit = probe(direct);
  if (hit) {
    return hit;
  }
  const name = path7.basename(ref);
  if (!name || name === "." || name === "..") {
    return void 0;
  }
  for (const rel of await deps.findByName(name)) {
    const found = probe(path7.resolve(root, rel));
    if (found) {
      return found;
    }
  }
  return void 0;
}

// src/handlers/files.ts
var SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;
var WIN_ABS_RE = /^[a-zA-Z]:[\\/]/;
var IMAGE_FILE_RE = /\.(?:png|jpe?g|gif|webp|avif|bmp|svg|ico)$/i;
function resolveDropTarget(raw, workspaceDir) {
  let abs;
  if (!WIN_ABS_RE.test(raw) && SCHEME_RE.test(raw)) {
    const fsPath = fileUriToFsPath(raw);
    if (!fsPath) {
      return "outside";
    }
    abs = fsPath;
  } else if (path8.isAbsolute(raw) || WIN_ABS_RE.test(raw)) {
    abs = raw;
  } else {
    abs = path8.resolve(workspaceDir, raw);
  }
  const rel = relativeInside(abs, workspaceDir);
  if (rel === void 0) {
    return "outside";
  }
  let stat;
  try {
    stat = fs6.statSync(abs);
  } catch {
    return "missing";
  }
  return { abs, rel, kind: stat.isDirectory() ? "directory" : "file" };
}
function relativeInside(abs, workspaceDir) {
  const root = path8.resolve(workspaceDir);
  const rel = path8.relative(root, path8.resolve(abs));
  if (!rel) {
    return ".";
  }
  if (rel.startsWith("..") || path8.isAbsolute(rel)) {
    return void 0;
  }
  return rel.split(path8.sep).join("/");
}
var fileHandlers = {
  async findFiles(ctx, msg) {
    const dir = ctx.workspaceDir;
    if (!dir) {
      return;
    }
    const { query, reqID } = msg;
    if (typeof query !== "string" || !query) {
      return;
    }
    try {
      const found = await findFiles(dir, query);
      ctx.post({
        type: "fileResults",
        reqID: typeof reqID === "string" ? reqID : void 0,
        query,
        files: found.filter((f) => f.type === "file").map((f) => {
          const abs = path8.join(dir, f.path);
          return { path: f.path, uri: toFileUri(abs) };
        })
      });
    } catch (err) {
      ctx.post({ type: "error", message: `File search failed: ${formatError(err)}` });
    }
  },
  async saveAttachment(ctx, msg) {
    const dir = ctx.workspaceDir;
    if (!dir) {
      ctx.post({ type: "error", message: "Open a folder first." });
      return;
    }
    const { reqID, data, mime } = msg;
    if (typeof reqID !== "string" || typeof data !== "string" || typeof mime !== "string") {
      return;
    }
    if (data.length > ATTACH_MAX_BASE64_CHARS) {
      ctx.post({ type: "attachmentSaved", reqID, error: "\u041A\u0430\u0440\u0442\u0438\u043D\u043A\u0430 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0431\u043E\u043B\u044C\u0448\u0430\u044F (\u0431\u043E\u043B\u044C\u0448\u0435 ~5 \u041C\u0411)." });
      return;
    }
    try {
      const saved = await saveAttachment(dir, data, mime);
      ctx.post({ type: "attachmentSaved", reqID, uri: saved.uri, name: saved.name });
      try {
        await pruneAttachments(dir);
      } catch (err) {
        diagError("attachments.prune", err);
      }
    } catch (err) {
      ctx.post({ type: "attachmentSaved", reqID, error: formatError(err) });
    }
  },
  async openFile(ctx, msg) {
    const dir = ctx.workspaceDir;
    const file = typeof msg.file === "string" ? msg.file : "";
    const startLine = cleanLineNumber(msg.startLine);
    const endLine = cleanLineNumber(msg.endLine);
    if (!file || !dir) {
      return;
    }
    const target = await resolveOpenTarget(file, dir, {
      exists: (p) => fs6.existsSync(p),
      isDirectory: (p) => {
        try {
          return fs6.statSync(p).isDirectory();
        } catch {
          return false;
        }
      },
      findByName: (name) => ctx.findWorkspaceFiles(name)
    });
    if (!target) {
      diagError("openFile.miss", file);
      return;
    }
    try {
      if (target.kind === "directory") {
        await vscode5.commands.executeCommand("revealInExplorer", vscode5.Uri.file(target.path));
        return;
      }
      if (IMAGE_FILE_RE.test(target.path)) {
        await vscode5.commands.executeCommand("vscode.open", vscode5.Uri.file(target.path));
        return;
      }
      const doc = await vscode5.workspace.openTextDocument(target.path);
      const editor = await vscode5.window.showTextDocument(doc, { preview: false });
      if (editor && startLine) {
        const lastLine = Math.max(0, doc.lineCount - 1);
        const from = Math.min(startLine - 1, lastLine);
        const to = Math.min((endLine ?? startLine) - 1, lastLine);
        const range = new vscode5.Range(from, 0, Math.max(from, to), 0);
        editor.revealRange(range, vscode5.TextEditorRevealType.InCenter);
        editor.selection = new vscode5.Selection(range.start, range.end);
      }
    } catch (err) {
      ctx.post({ type: "error", message: `Cannot open ${file}: ${formatError(err)}` });
    }
  },
  async resolveDrops(ctx, msg) {
    const reqID = typeof msg.reqID === "string" ? msg.reqID : void 0;
    const dir = ctx.workspaceDir;
    const items = Array.isArray(msg.items) ? msg.items.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 2048).slice(0, DROP_MAX_ITEMS) : [];
    if (!dir) {
      ctx.post({ type: "dropResolved", reqID, entries: [], error: "\u041E\u0442\u043A\u0440\u043E\u0439 \u043F\u0430\u043F\u043A\u0443, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C \u0444\u0430\u0439\u043B\u044B \u0438 \u043F\u0430\u043F\u043A\u0438." });
      return;
    }
    const entries = [];
    let outside = 0;
    let missing = 0;
    for (const item of items) {
      const target = resolveDropTarget(item, dir);
      if (target === "outside") {
        outside++;
        continue;
      }
      if (target === "missing") {
        missing++;
        continue;
      }
      if (entries.some((e) => e.path === target.rel)) {
        continue;
      }
      entries.push({ path: target.rel, uri: toFileUri(target.abs), kind: target.kind });
    }
    ctx.post({ type: "dropResolved", reqID, entries, outside, missing });
  },
  async resolveImage(ctx, msg) {
    const reqID = typeof msg.reqID === "string" ? msg.reqID : "";
    const posted = typeof msg.src === "string" ? msg.src.trim() : "";
    if (!reqID || !posted) {
      return;
    }
    const fromUri = /^file:/i.test(posted) ? fileUriToFsPath(posted) : void 0;
    const refs = [fromUri ?? posted];
    try {
      const decoded = decodeURIComponent(posted);
      if (decoded !== posted) {
        refs.push(decoded);
      }
    } catch {
    }
    for (const ref of refs) {
      const target = await resolveOpenTarget(ref, ctx.workspaceDir, {
        exists: (p) => fs6.existsSync(p),
        isDirectory: (p) => {
          try {
            return fs6.statSync(p).isDirectory();
          } catch {
            return false;
          }
        },
        findByName: (name) => ctx.findWorkspaceFiles(name)
      });
      if (!target || target.kind !== "file" || !IMAGE_FILE_RE.test(target.path)) {
        continue;
      }
      const url = ctx.mediaUri(target.path);
      if (url) {
        ctx.post({ type: "imageResolved", reqID, url, uri: toFileUri(target.path) });
        return;
      }
    }
    ctx.post({ type: "imageResolved", reqID });
  },
  async openAttachment(ctx, msg) {
    const uri = msg.uri;
    const dir = ctx.workspaceDir;
    if (typeof uri !== "string" || !dir || !fileUriInsideWorkspace(uri, dir)) {
      ctx.post({ type: "error", message: "\u0412\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0432\u043D\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0439 \u043F\u0430\u043F\u043A\u0438 \u043E\u0442\u043A\u043B\u043E\u043D\u0435\u043D\u043E." });
      return;
    }
    const fsPath = fileUriToFsPath(uri);
    if (!fsPath) {
      ctx.post({ type: "error", message: "\u041D\u0435 \u0441\u043C\u043E\u0433 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u043F\u0443\u0442\u044C \u0432\u043B\u043E\u0436\u0435\u043D\u0438\u044F." });
      return;
    }
    try {
      await vscode5.commands.executeCommand("vscode.open", vscode5.Uri.file(fsPath));
    } catch (err) {
      ctx.post({ type: "error", message: `Cannot open attachment: ${formatError(err)}` });
    }
  }
};

// src/handlers/forms.ts
var formHandlers = {
  async listPermissions(ctx) {
    await ctx.refreshPermissions();
  },
  async replyPermission(ctx, msg) {
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      return;
    }
    const { requestID, decision } = msg;
    if (typeof requestID !== "string" || decision !== "once" && decision !== "always" && decision !== "reject") {
      ctx.post({ type: "error", message: "Bad permission reply (need requestID + once|always|reject)." });
      return;
    }
    try {
      await replyPermission(sessionID, requestID, decision);
    } catch (err) {
      ctx.post({ type: "error", message: `Permission reply failed: ${formatError(err)}` });
    }
    await ctx.refreshPermissions();
  },
  async replyForm(ctx, msg) {
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      return;
    }
    const { formID, answer } = msg;
    if (typeof formID !== "string" || !isSafeFormAnswer(answer)) {
      ctx.post({ type: "error", message: "Bad form reply (need formID + answer)." });
      return;
    }
    try {
      await replyForm(sessionID, formID, answer);
    } catch (err) {
      ctx.post({ type: "error", message: `Question reply failed: ${formatError(err)}` });
    }
    await ctx.refreshForms();
  },
  async cancelForm(ctx, msg) {
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      return;
    }
    const { formID } = msg;
    if (typeof formID !== "string") {
      return;
    }
    try {
      await cancelForm(sessionID, formID);
    } catch (err) {
      ctx.post({ type: "error", message: `Question close failed: ${formatError(err)}` });
    }
    await ctx.refreshForms();
  }
};

// src/handlers/sessions.ts
import * as vscode6 from "vscode";
async function ensureBuildAgent(sessionID) {
  try {
    const info = await getSession(sessionID);
    if (info.agent && info.agent !== BUILD_AGENT) {
      await switchSessionAgent(sessionID, BUILD_AGENT);
    }
  } catch (err) {
    diagError("agent.ensureBuild", err);
  }
}
var sessionHandlers = {
  async ready(ctx) {
    ctx.post({ type: "voiceState", enabled: voiceAnswersEnabled() });
    await ctx.refreshSessions();
    await ctx.refreshAuthCatalogs();
    await ctx.refreshLiveSessions();
    const sessionID = ctx.sessionID;
    if (!sessionID) {
      return;
    }
    ctx.resetSubagentCards();
    ctx.post({ type: "sessionSelected", sessionID });
    await ctx.refreshCurrent();
    await ctx.refreshPermissions();
    await ctx.refreshForms();
    await ctx.refreshSessionModel();
  },
  async listSessions(ctx) {
    await ctx.refreshSessions();
  },
  /**
   * One search box for the archive: the panel already filters titles locally,
   * this answers the message-content half. An empty query is a no-op so the
   * panel can clear the box without a round trip cost.
   */
  async searchSessions(ctx, msg) {
    const query = typeof msg.query === "string" ? msg.query.trim() : "";
    if (!query) {
      ctx.post({ type: "sessionSearch", query: "", hits: [] });
      return;
    }
    try {
      const hits = await ctx.searchSessions(query);
      ctx.post({ type: "sessionSearch", query, hits });
    } catch (err) {
      diagError("session.search", err);
      ctx.post({
        type: "sessionSearch",
        query,
        hits: [],
        error: `\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F\u043C \u043D\u0435 \u0443\u0434\u0430\u043B\u0441\u044F: ${formatError(err)}`
      });
    }
  },
  async createSession(ctx) {
    if (!ctx.workspaceDir) {
      ctx.post({ type: "error", message: "Open a folder first." });
      return;
    }
    const id = await ctx.createSessionWithStoredPrefs();
    ctx.sessionID = id;
    ctx.resetSubagentCards();
    ctx.post({ type: "sessionSelected", sessionID: id });
    await ctx.refreshSessions();
    await ctx.refreshCurrent();
    await ctx.refreshSessionModel();
  },
  async selectSession(ctx, msg) {
    const id = msg.sessionID;
    if (typeof id !== "string" || !id) {
      return;
    }
    ctx.sessionID = id;
    ctx.resetSubagentCards();
    ctx.post({ type: "sessionSelected", sessionID: id });
    await ensureBuildAgent(id);
    await ctx.refreshCurrent();
    await ctx.refreshPermissions();
    await ctx.refreshForms();
    await ctx.refreshSessionModel();
  },
  async deleteSession(ctx, msg) {
    const raw = msg.sessionID;
    const id = typeof raw === "string" && raw ? raw : ctx.sessionID;
    if (!id) {
      return;
    }
    const answer = await vscode6.window.showWarningMessage(
      "Delete this OpenCode session? The conversation is gone for good.",
      { modal: true },
      "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"
    );
    if (answer !== "\u0423\u0434\u0430\u043B\u0438\u0442\u044C") {
      return;
    }
    try {
      await removeSession(id);
      ctx.forgetPreview(id);
    } catch (err) {
      ctx.post({ type: "error", message: `Delete failed: ${formatError(err)}` });
      return;
    }
    if (ctx.sessionID === id) {
      ctx.sessionID = void 0;
      ctx.resetSubagentCards();
      ctx.onModel(void 0);
      ctx.post({ type: "sessionSelected", sessionID: null, deletedID: id });
    }
    await ctx.refreshSessions();
  },
  async renameSession(ctx, msg) {
    const sessionID = typeof msg.sessionID === "string" ? msg.sessionID : "";
    const title = typeof msg.title === "string" ? msg.title.trim() : "";
    if (!sessionID || !title) {
      return;
    }
    try {
      await renameSession(sessionID, title);
    } catch (err) {
      ctx.post({ type: "error", message: `Rename failed: ${formatError(err)}` });
      return;
    }
    await ctx.refreshSessions();
  },
  async compactSession(ctx) {
    if (!ctx.sessionID) {
      return;
    }
    try {
      await compactSession(ctx.sessionID);
      await ctx.refreshCurrent();
    } catch (err) {
      ctx.post({ type: "error", message: `Context compaction failed: ${formatError(err)}` });
    }
  }
};

// src/handlers/clipboard.ts
import * as vscode7 from "vscode";
var COPY_MAX_CHARS = 4096;
var clipboardHandlers = {
  async copyText(_ctx, msg) {
    const text = typeof msg.text === "string" ? msg.text : "";
    if (!text || text.length > COPY_MAX_CHARS) {
      return;
    }
    await vscode7.env.clipboard.writeText(text);
    vscode7.window.setStatusBarMessage(`\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E: ${text.slice(0, 40)}`, 2e3);
  }
};

// src/handlers/types.ts
var REQUEST_TYPES = [
  "ready",
  "listSessions",
  "searchSessions",
  "createSession",
  "selectSession",
  "deleteSession",
  "renameSession",
  "copyText",
  "send",
  "stop",
  "compactSession",
  "checkDelivery",
  "listPermissions",
  "replyPermission",
  "replyForm",
  "cancelForm",
  "switchModel",
  "switchAgent",
  "listCatalogs",
  "listProviders",
  "refreshCatalogs",
  "findFiles",
  "saveAttachment",
  "resolveDrops",
  "resolveImage",
  "startRecording",
  "stopRecording",
  "setVoiceMode",
  "voiceDone",
  "openFile",
  "openAttachment",
  "connectKey",
  "oauthStart",
  "oauthCode",
  "oauthCancel",
  "cmdStart",
  "cmdCancel",
  "credRemove",
  "credActivate",
  "credRename",
  "balanceCheck",
  "balanceAll",
  "wellknownAdd",
  "openUrl",
  "getDiff",
  "openSessionDiff",
  "acceptDiff",
  "rejectDiff"
];

// src/handlers/index.ts
var requestHandlers = {
  ...sessionHandlers,
  ...chatHandlers,
  ...catalogHandlers,
  ...fileHandlers,
  ...dictationHandlers,
  ...authHandlers,
  ...diffHandlers,
  ...formHandlers,
  ...voiceHandlers,
  ...clipboardHandlers
};
async function dispatchRequest(ctx, msg) {
  const type = msg?.type;
  if (typeof type !== "string" || !REQUEST_TYPES.includes(type)) {
    return;
  }
  await requestHandlers[type](ctx, msg);
}

// src/browserTools.ts
import * as vscode8 from "vscode";
import * as fs7 from "node:fs";
import * as os4 from "node:os";
import * as path9 from "node:path";
import { spawn as spawn7 } from "node:child_process";

// ../../node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text, ignoreTrivia = false) {
  const len = text.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0;
    let value2 = 0;
    while (digits < count || !exact) {
      let ch = text.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value2 = value2 * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value2 = value2 * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value2 = value2 * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count) {
      value2 = -1;
    }
    return value2;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text.length && text.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text.substring(start, pos);
      }
    }
    let end = pos;
    if (pos < text.length && (text.charCodeAt(pos) === 69 || text.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text.length && text.charCodeAt(pos) === 43 || text.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text.charCodeAt(pos);
      if (ch === 34) {
        result += text.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text.substring(start, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += "\n";
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "	";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text.substring(start, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text.charCodeAt(pos) === 10) {
        pos++;
        value += "\n";
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      case 47:
        const start = pos - 1;
        if (text.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text.substring(start, pos);
          return token = 12;
        }
        if (text.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text.charCodeAt(pos);
            if (ch === 42 && text.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text.substring(start, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text.charCodeAt(pos))) {
          return token = 16;
        }
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["lineFeed"] = 10] = "lineFeed";
  CharacterCodes2[CharacterCodes2["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes2[CharacterCodes2["space"] = 32] = "space";
  CharacterCodes2[CharacterCodes2["_0"] = 48] = "_0";
  CharacterCodes2[CharacterCodes2["_1"] = 49] = "_1";
  CharacterCodes2[CharacterCodes2["_2"] = 50] = "_2";
  CharacterCodes2[CharacterCodes2["_3"] = 51] = "_3";
  CharacterCodes2[CharacterCodes2["_4"] = 52] = "_4";
  CharacterCodes2[CharacterCodes2["_5"] = 53] = "_5";
  CharacterCodes2[CharacterCodes2["_6"] = 54] = "_6";
  CharacterCodes2[CharacterCodes2["_7"] = 55] = "_7";
  CharacterCodes2[CharacterCodes2["_8"] = 56] = "_8";
  CharacterCodes2[CharacterCodes2["_9"] = 57] = "_9";
  CharacterCodes2[CharacterCodes2["a"] = 97] = "a";
  CharacterCodes2[CharacterCodes2["b"] = 98] = "b";
  CharacterCodes2[CharacterCodes2["c"] = 99] = "c";
  CharacterCodes2[CharacterCodes2["d"] = 100] = "d";
  CharacterCodes2[CharacterCodes2["e"] = 101] = "e";
  CharacterCodes2[CharacterCodes2["f"] = 102] = "f";
  CharacterCodes2[CharacterCodes2["g"] = 103] = "g";
  CharacterCodes2[CharacterCodes2["h"] = 104] = "h";
  CharacterCodes2[CharacterCodes2["i"] = 105] = "i";
  CharacterCodes2[CharacterCodes2["j"] = 106] = "j";
  CharacterCodes2[CharacterCodes2["k"] = 107] = "k";
  CharacterCodes2[CharacterCodes2["l"] = 108] = "l";
  CharacterCodes2[CharacterCodes2["m"] = 109] = "m";
  CharacterCodes2[CharacterCodes2["n"] = 110] = "n";
  CharacterCodes2[CharacterCodes2["o"] = 111] = "o";
  CharacterCodes2[CharacterCodes2["p"] = 112] = "p";
  CharacterCodes2[CharacterCodes2["q"] = 113] = "q";
  CharacterCodes2[CharacterCodes2["r"] = 114] = "r";
  CharacterCodes2[CharacterCodes2["s"] = 115] = "s";
  CharacterCodes2[CharacterCodes2["t"] = 116] = "t";
  CharacterCodes2[CharacterCodes2["u"] = 117] = "u";
  CharacterCodes2[CharacterCodes2["v"] = 118] = "v";
  CharacterCodes2[CharacterCodes2["w"] = 119] = "w";
  CharacterCodes2[CharacterCodes2["x"] = 120] = "x";
  CharacterCodes2[CharacterCodes2["y"] = 121] = "y";
  CharacterCodes2[CharacterCodes2["z"] = 122] = "z";
  CharacterCodes2[CharacterCodes2["A"] = 65] = "A";
  CharacterCodes2[CharacterCodes2["B"] = 66] = "B";
  CharacterCodes2[CharacterCodes2["C"] = 67] = "C";
  CharacterCodes2[CharacterCodes2["D"] = 68] = "D";
  CharacterCodes2[CharacterCodes2["E"] = 69] = "E";
  CharacterCodes2[CharacterCodes2["F"] = 70] = "F";
  CharacterCodes2[CharacterCodes2["G"] = 71] = "G";
  CharacterCodes2[CharacterCodes2["H"] = 72] = "H";
  CharacterCodes2[CharacterCodes2["I"] = 73] = "I";
  CharacterCodes2[CharacterCodes2["J"] = 74] = "J";
  CharacterCodes2[CharacterCodes2["K"] = 75] = "K";
  CharacterCodes2[CharacterCodes2["L"] = 76] = "L";
  CharacterCodes2[CharacterCodes2["M"] = 77] = "M";
  CharacterCodes2[CharacterCodes2["N"] = 78] = "N";
  CharacterCodes2[CharacterCodes2["O"] = 79] = "O";
  CharacterCodes2[CharacterCodes2["P"] = 80] = "P";
  CharacterCodes2[CharacterCodes2["Q"] = 81] = "Q";
  CharacterCodes2[CharacterCodes2["R"] = 82] = "R";
  CharacterCodes2[CharacterCodes2["S"] = 83] = "S";
  CharacterCodes2[CharacterCodes2["T"] = 84] = "T";
  CharacterCodes2[CharacterCodes2["U"] = 85] = "U";
  CharacterCodes2[CharacterCodes2["V"] = 86] = "V";
  CharacterCodes2[CharacterCodes2["W"] = 87] = "W";
  CharacterCodes2[CharacterCodes2["X"] = 88] = "X";
  CharacterCodes2[CharacterCodes2["Y"] = 89] = "Y";
  CharacterCodes2[CharacterCodes2["Z"] = 90] = "Z";
  CharacterCodes2[CharacterCodes2["asterisk"] = 42] = "asterisk";
  CharacterCodes2[CharacterCodes2["backslash"] = 92] = "backslash";
  CharacterCodes2[CharacterCodes2["closeBrace"] = 125] = "closeBrace";
  CharacterCodes2[CharacterCodes2["closeBracket"] = 93] = "closeBracket";
  CharacterCodes2[CharacterCodes2["colon"] = 58] = "colon";
  CharacterCodes2[CharacterCodes2["comma"] = 44] = "comma";
  CharacterCodes2[CharacterCodes2["dot"] = 46] = "dot";
  CharacterCodes2[CharacterCodes2["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes2[CharacterCodes2["minus"] = 45] = "minus";
  CharacterCodes2[CharacterCodes2["openBrace"] = 123] = "openBrace";
  CharacterCodes2[CharacterCodes2["openBracket"] = 91] = "openBracket";
  CharacterCodes2[CharacterCodes2["plus"] = 43] = "plus";
  CharacterCodes2[CharacterCodes2["slash"] = 47] = "slash";
  CharacterCodes2[CharacterCodes2["formFeed"] = 12] = "formFeed";
  CharacterCodes2[CharacterCodes2["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// ../../node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + " ".repeat(index);
    })
  },
  "	": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + "	".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "	".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + "	".repeat(index);
    })
  }
};
var supportedEols = ["\n", "\r", "\r\n"];

// ../../node_modules/jsonc-parser/lib/esm/impl/format.js
function format(documentText, range, options) {
  let initialIndentLevel;
  let formatText;
  let formatTextStart;
  let rangeStart;
  let rangeEnd;
  if (range) {
    rangeStart = range.offset;
    rangeEnd = rangeStart + range.length;
    formatTextStart = rangeStart;
    while (formatTextStart > 0 && !isEOL(documentText, formatTextStart - 1)) {
      formatTextStart--;
    }
    let endOffset = rangeEnd;
    while (endOffset < documentText.length && !isEOL(documentText, endOffset)) {
      endOffset++;
    }
    formatText = documentText.substring(formatTextStart, endOffset);
    initialIndentLevel = computeIndentLevel(formatText, options);
  } else {
    formatText = documentText;
    initialIndentLevel = 0;
    formatTextStart = 0;
    rangeStart = 0;
    rangeEnd = documentText.length;
  }
  const eol = getEOL(options, documentText);
  const eolFastPathSupported = supportedEols.includes(eol);
  let numberLineBreaks = 0;
  let indentLevel = 0;
  let indentValue;
  if (options.insertSpaces) {
    indentValue = cachedSpaces[options.tabSize || 4] ?? repeat(cachedSpaces[1], options.tabSize || 4);
  } else {
    indentValue = "	";
  }
  const indentType = indentValue === "	" ? "	" : " ";
  let scanner = createScanner(formatText, false);
  let hasError = false;
  function newLinesAndIndent() {
    if (numberLineBreaks > 1) {
      return repeat(eol, numberLineBreaks) + repeat(indentValue, initialIndentLevel + indentLevel);
    }
    const amountOfSpaces = indentValue.length * (initialIndentLevel + indentLevel);
    if (!eolFastPathSupported || amountOfSpaces > cachedBreakLinesWithSpaces[indentType][eol].length) {
      return eol + repeat(indentValue, initialIndentLevel + indentLevel);
    }
    if (amountOfSpaces <= 0) {
      return eol;
    }
    return cachedBreakLinesWithSpaces[indentType][eol][amountOfSpaces];
  }
  function scanNext() {
    let token = scanner.scan();
    numberLineBreaks = 0;
    while (token === 15 || token === 14) {
      if (token === 14 && options.keepLines) {
        numberLineBreaks += 1;
      } else if (token === 14) {
        numberLineBreaks = 1;
      }
      token = scanner.scan();
    }
    hasError = token === 16 || scanner.getTokenError() !== 0;
    return token;
  }
  const editOperations = [];
  function addEdit(text, startOffset, endOffset) {
    if (!hasError && (!range || startOffset < rangeEnd && endOffset > rangeStart) && documentText.substring(startOffset, endOffset) !== text) {
      editOperations.push({ offset: startOffset, length: endOffset - startOffset, content: text });
    }
  }
  let firstToken = scanNext();
  if (options.keepLines && numberLineBreaks > 0) {
    addEdit(repeat(eol, numberLineBreaks), 0, 0);
  }
  if (firstToken !== 17) {
    let firstTokenStart = scanner.getTokenOffset() + formatTextStart;
    let initialIndent = indentValue.length * initialIndentLevel < 20 && options.insertSpaces ? cachedSpaces[indentValue.length * initialIndentLevel] : repeat(indentValue, initialIndentLevel);
    addEdit(initialIndent, formatTextStart, firstTokenStart);
  }
  while (firstToken !== 17) {
    let firstTokenEnd = scanner.getTokenOffset() + scanner.getTokenLength() + formatTextStart;
    let secondToken = scanNext();
    let replaceContent = "";
    let needsLineBreak = false;
    while (numberLineBreaks === 0 && (secondToken === 12 || secondToken === 13)) {
      let commentTokenStart = scanner.getTokenOffset() + formatTextStart;
      addEdit(cachedSpaces[1], firstTokenEnd, commentTokenStart);
      firstTokenEnd = scanner.getTokenOffset() + scanner.getTokenLength() + formatTextStart;
      needsLineBreak = secondToken === 12;
      replaceContent = needsLineBreak ? newLinesAndIndent() : "";
      secondToken = scanNext();
    }
    if (secondToken === 2) {
      if (firstToken !== 1) {
        indentLevel--;
      }
      ;
      if (options.keepLines && numberLineBreaks > 0 || !options.keepLines && firstToken !== 1) {
        replaceContent = newLinesAndIndent();
      } else if (options.keepLines) {
        replaceContent = cachedSpaces[1];
      }
    } else if (secondToken === 4) {
      if (firstToken !== 3) {
        indentLevel--;
      }
      ;
      if (options.keepLines && numberLineBreaks > 0 || !options.keepLines && firstToken !== 3) {
        replaceContent = newLinesAndIndent();
      } else if (options.keepLines) {
        replaceContent = cachedSpaces[1];
      }
    } else {
      switch (firstToken) {
        case 3:
        case 1:
          indentLevel++;
          if (options.keepLines && numberLineBreaks > 0 || !options.keepLines) {
            replaceContent = newLinesAndIndent();
          } else {
            replaceContent = cachedSpaces[1];
          }
          break;
        case 5:
          if (options.keepLines && numberLineBreaks > 0 || !options.keepLines) {
            replaceContent = newLinesAndIndent();
          } else {
            replaceContent = cachedSpaces[1];
          }
          break;
        case 12:
          replaceContent = newLinesAndIndent();
          break;
        case 13:
          if (numberLineBreaks > 0) {
            replaceContent = newLinesAndIndent();
          } else if (!needsLineBreak) {
            replaceContent = cachedSpaces[1];
          }
          break;
        case 6:
          if (options.keepLines && numberLineBreaks > 0) {
            replaceContent = newLinesAndIndent();
          } else if (!needsLineBreak) {
            replaceContent = cachedSpaces[1];
          }
          break;
        case 10:
          if (options.keepLines && numberLineBreaks > 0) {
            replaceContent = newLinesAndIndent();
          } else if (secondToken === 6 && !needsLineBreak) {
            replaceContent = "";
          }
          break;
        case 7:
        case 8:
        case 9:
        case 11:
        case 2:
        case 4:
          if (options.keepLines && numberLineBreaks > 0) {
            replaceContent = newLinesAndIndent();
          } else {
            if ((secondToken === 12 || secondToken === 13) && !needsLineBreak) {
              replaceContent = cachedSpaces[1];
            } else if (secondToken !== 5 && secondToken !== 17) {
              hasError = true;
            }
          }
          break;
        case 16:
          hasError = true;
          break;
      }
      if (numberLineBreaks > 0 && (secondToken === 12 || secondToken === 13)) {
        replaceContent = newLinesAndIndent();
      }
    }
    if (secondToken === 17) {
      if (options.keepLines && numberLineBreaks > 0) {
        replaceContent = newLinesAndIndent();
      } else {
        replaceContent = options.insertFinalNewline ? eol : "";
      }
    }
    const secondTokenStart = scanner.getTokenOffset() + formatTextStart;
    addEdit(replaceContent, firstTokenEnd, secondTokenStart);
    firstToken = secondToken;
  }
  return editOperations;
}
function repeat(s, count) {
  let result = "";
  for (let i = 0; i < count; i++) {
    result += s;
  }
  return result;
}
function computeIndentLevel(content, options) {
  let i = 0;
  let nChars = 0;
  const tabSize = options.tabSize || 4;
  while (i < content.length) {
    let ch = content.charAt(i);
    if (ch === cachedSpaces[1]) {
      nChars++;
    } else if (ch === "	") {
      nChars += tabSize;
    } else {
      break;
    }
    i++;
  }
  return Math.floor(nChars / tabSize);
}
function getEOL(options, text) {
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (ch === "\r") {
      if (i + 1 < text.length && text.charAt(i + 1) === "\n") {
        return "\r\n";
      }
      return "\r";
    } else if (ch === "\n") {
      return "\n";
    }
  }
  return options && options.eol || "\n";
}
function isEOL(text, offset) {
  return "\r\n".indexOf(text.charAt(offset)) !== -1;
}

// ../../node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse2(text, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object = {};
      onValue(object);
      previousParents.push(currentParent);
      currentParent = object;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text, visitor, options);
  return currentParent[0];
}
function parseTree(text, errors = [], options = ParseOptions.DEFAULT) {
  let currentParent = { type: "array", offset: -1, length: -1, children: [], parent: void 0 };
  function ensurePropertyComplete(endOffset) {
    if (currentParent.type === "property") {
      currentParent.length = endOffset - currentParent.offset;
      currentParent = currentParent.parent;
    }
  }
  function onValue(valueNode) {
    currentParent.children.push(valueNode);
    return valueNode;
  }
  const visitor = {
    onObjectBegin: (offset) => {
      currentParent = onValue({ type: "object", offset, length: -1, parent: currentParent, children: [] });
    },
    onObjectProperty: (name, offset, length) => {
      currentParent = onValue({ type: "property", offset, length: -1, parent: currentParent, children: [] });
      currentParent.children.push({ type: "string", value: name, offset, length, parent: currentParent });
    },
    onObjectEnd: (offset, length) => {
      ensurePropertyComplete(offset + length);
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onArrayBegin: (offset, length) => {
      currentParent = onValue({ type: "array", offset, length: -1, parent: currentParent, children: [] });
    },
    onArrayEnd: (offset, length) => {
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onLiteralValue: (value, offset, length) => {
      onValue({ type: getNodeType(value), offset, length, parent: currentParent, value });
      ensurePropertyComplete(offset + length);
    },
    onSeparator: (sep4, offset, length) => {
      if (currentParent.type === "property") {
        if (sep4 === ":") {
          currentParent.colonOffset = offset;
        } else if (sep4 === ",") {
          ensurePropertyComplete(offset);
        }
      }
    },
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text, visitor, options);
  const result = currentParent.children[0];
  if (result) {
    delete result.parent;
  }
  return result;
}
function findNodeAtLocation(root, path11) {
  if (!root) {
    return void 0;
  }
  let node = root;
  for (let segment of path11) {
    if (typeof segment === "string") {
      if (node.type !== "object" || !Array.isArray(node.children)) {
        return void 0;
      }
      let found = false;
      for (const propertyNode of node.children) {
        if (Array.isArray(propertyNode.children) && propertyNode.children[0].value === segment && propertyNode.children.length === 2) {
          node = propertyNode.children[1];
          found = true;
          break;
        }
      }
      if (!found) {
        return void 0;
      }
    } else {
      const index = segment;
      if (node.type !== "array" || index < 0 || !Array.isArray(node.children) || index >= node.children.length) {
        return void 0;
      }
      node = node.children[index];
    }
  }
  return node;
}
function visit(text, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(
            14
            /* ParseErrorCode.InvalidUnicode */
          );
          break;
        case 5:
          handleError(
            15
            /* ParseErrorCode.InvalidEscapeCharacter */
          );
          break;
        case 3:
          handleError(
            13
            /* ParseErrorCode.UnexpectedEndOfNumber */
          );
          break;
        case 1:
          if (!disallowComments) {
            handleError(
              11
              /* ParseErrorCode.UnexpectedEndOfComment */
            );
          }
          break;
        case 2:
          handleError(
            12
            /* ParseErrorCode.UnexpectedEndOfString */
          );
          break;
        case 6:
          handleError(
            16
            /* ParseErrorCode.InvalidCharacter */
          );
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(
              10
              /* ParseErrorCode.InvalidCommentToken */
            );
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(
            1
            /* ParseErrorCode.InvalidSymbol */
          );
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(
            2
            /* ParseErrorCode.InvalidNumberFormat */
          );
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
    } else {
      handleError(5, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [
        2
        /* SyntaxKind.CloseBraceToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [
          4,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [
        4
        /* SyntaxKind.CloseBracketToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}
function getNodeType(value) {
  switch (typeof value) {
    case "boolean":
      return "boolean";
    case "number":
      return "number";
    case "string":
      return "string";
    case "object": {
      if (!value) {
        return "null";
      } else if (Array.isArray(value)) {
        return "array";
      }
      return "object";
    }
    default:
      return "null";
  }
}

// ../../node_modules/jsonc-parser/lib/esm/impl/edit.js
function setProperty(text, originalPath, value, options) {
  const path11 = originalPath.slice();
  const errors = [];
  const root = parseTree(text, errors);
  let parent = void 0;
  let lastSegment = void 0;
  while (path11.length > 0) {
    lastSegment = path11.pop();
    parent = findNodeAtLocation(root, path11);
    if (parent === void 0 && value !== void 0) {
      if (typeof lastSegment === "string") {
        value = { [lastSegment]: value };
      } else {
        value = [value];
      }
    } else {
      break;
    }
  }
  if (!parent) {
    if (value === void 0) {
      throw new Error("Can not delete in empty document");
    }
    return withFormatting(text, { offset: root ? root.offset : 0, length: root ? root.length : 0, content: JSON.stringify(value) }, options);
  } else if (parent.type === "object" && typeof lastSegment === "string" && Array.isArray(parent.children)) {
    const existing = findNodeAtLocation(parent, [lastSegment]);
    if (existing !== void 0) {
      if (value === void 0) {
        if (!existing.parent) {
          throw new Error("Malformed AST");
        }
        const propertyIndex = parent.children.indexOf(existing.parent);
        let removeBegin;
        let removeEnd = existing.parent.offset + existing.parent.length;
        if (propertyIndex > 0) {
          let previous = parent.children[propertyIndex - 1];
          removeBegin = previous.offset + previous.length;
        } else {
          removeBegin = parent.offset + 1;
          if (parent.children.length > 1) {
            let next = parent.children[1];
            removeEnd = next.offset;
          }
        }
        return withFormatting(text, { offset: removeBegin, length: removeEnd - removeBegin, content: "" }, options);
      } else {
        return withFormatting(text, { offset: existing.offset, length: existing.length, content: JSON.stringify(value) }, options);
      }
    } else {
      if (value === void 0) {
        return [];
      }
      const newProperty = `${JSON.stringify(lastSegment)}: ${JSON.stringify(value)}`;
      const index = options.getInsertionIndex ? options.getInsertionIndex(parent.children.map((p) => p.children[0].value)) : parent.children.length;
      let edit;
      if (index > 0) {
        let previous = parent.children[index - 1];
        edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
      } else if (parent.children.length === 0) {
        edit = { offset: parent.offset + 1, length: 0, content: newProperty };
      } else {
        edit = { offset: parent.offset + 1, length: 0, content: newProperty + "," };
      }
      return withFormatting(text, edit, options);
    }
  } else if (parent.type === "array" && typeof lastSegment === "number" && Array.isArray(parent.children)) {
    const insertIndex = lastSegment;
    if (insertIndex === -1) {
      const newProperty = `${JSON.stringify(value)}`;
      let edit;
      if (parent.children.length === 0) {
        edit = { offset: parent.offset + 1, length: 0, content: newProperty };
      } else {
        const previous = parent.children[parent.children.length - 1];
        edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
      }
      return withFormatting(text, edit, options);
    } else if (value === void 0 && parent.children.length >= 0) {
      const removalIndex = lastSegment;
      const toRemove = parent.children[removalIndex];
      let edit;
      if (parent.children.length === 1) {
        edit = { offset: parent.offset + 1, length: parent.length - 2, content: "" };
      } else if (parent.children.length - 1 === removalIndex) {
        let previous = parent.children[removalIndex - 1];
        let offset = previous.offset + previous.length;
        let parentEndOffset = parent.offset + parent.length;
        edit = { offset, length: parentEndOffset - 2 - offset, content: "" };
      } else {
        edit = { offset: toRemove.offset, length: parent.children[removalIndex + 1].offset - toRemove.offset, content: "" };
      }
      return withFormatting(text, edit, options);
    } else if (value !== void 0) {
      let edit;
      const newProperty = `${JSON.stringify(value)}`;
      if (!options.isArrayInsertion && parent.children.length > lastSegment) {
        const toModify = parent.children[lastSegment];
        edit = { offset: toModify.offset, length: toModify.length, content: newProperty };
      } else if (parent.children.length === 0 || lastSegment === 0) {
        edit = { offset: parent.offset + 1, length: 0, content: parent.children.length === 0 ? newProperty : newProperty + "," };
      } else {
        const index = lastSegment > parent.children.length ? parent.children.length : lastSegment;
        const previous = parent.children[index - 1];
        edit = { offset: previous.offset + previous.length, length: 0, content: "," + newProperty };
      }
      return withFormatting(text, edit, options);
    } else {
      throw new Error(`Can not ${value === void 0 ? "remove" : options.isArrayInsertion ? "insert" : "modify"} Array index ${insertIndex} as length is not sufficient`);
    }
  } else {
    throw new Error(`Can not add ${typeof lastSegment !== "number" ? "index" : "property"} to parent of type ${parent.type}`);
  }
}
function withFormatting(text, edit, options) {
  if (!options.formattingOptions) {
    return [edit];
  }
  let newText = applyEdit(text, edit);
  let begin = edit.offset;
  let end = edit.offset + edit.content.length;
  if (edit.length === 0 || edit.content.length === 0) {
    while (begin > 0 && !isEOL(newText, begin - 1)) {
      begin--;
    }
    while (end < newText.length && !isEOL(newText, end)) {
      end++;
    }
  }
  const edits = format(newText, { offset: begin, length: end - begin }, { ...options.formattingOptions, keepLines: false });
  for (let i = edits.length - 1; i >= 0; i--) {
    const edit2 = edits[i];
    newText = applyEdit(newText, edit2);
    begin = Math.min(begin, edit2.offset);
    end = Math.max(end, edit2.offset + edit2.length);
    end += edit2.content.length - edit2.length;
  }
  const editLength = text.length - (newText.length - end) - begin;
  return [{ offset: begin, length: editLength, content: newText.substring(begin, end) }];
}
function applyEdit(text, edit) {
  return text.substring(0, edit.offset) + edit.content + text.substring(edit.offset + edit.length);
}

// ../../node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2["None"] = 0] = "None";
  ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind2) {
  SyntaxKind2[SyntaxKind2["OpenBraceToken"] = 1] = "OpenBraceToken";
  SyntaxKind2[SyntaxKind2["CloseBraceToken"] = 2] = "CloseBraceToken";
  SyntaxKind2[SyntaxKind2["OpenBracketToken"] = 3] = "OpenBracketToken";
  SyntaxKind2[SyntaxKind2["CloseBracketToken"] = 4] = "CloseBracketToken";
  SyntaxKind2[SyntaxKind2["CommaToken"] = 5] = "CommaToken";
  SyntaxKind2[SyntaxKind2["ColonToken"] = 6] = "ColonToken";
  SyntaxKind2[SyntaxKind2["NullKeyword"] = 7] = "NullKeyword";
  SyntaxKind2[SyntaxKind2["TrueKeyword"] = 8] = "TrueKeyword";
  SyntaxKind2[SyntaxKind2["FalseKeyword"] = 9] = "FalseKeyword";
  SyntaxKind2[SyntaxKind2["StringLiteral"] = 10] = "StringLiteral";
  SyntaxKind2[SyntaxKind2["NumericLiteral"] = 11] = "NumericLiteral";
  SyntaxKind2[SyntaxKind2["LineCommentTrivia"] = 12] = "LineCommentTrivia";
  SyntaxKind2[SyntaxKind2["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
  SyntaxKind2[SyntaxKind2["LineBreakTrivia"] = 14] = "LineBreakTrivia";
  SyntaxKind2[SyntaxKind2["Trivia"] = 15] = "Trivia";
  SyntaxKind2[SyntaxKind2["Unknown"] = 16] = "Unknown";
  SyntaxKind2[SyntaxKind2["EOF"] = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse3 = parse2;
var ParseErrorCode;
(function(ParseErrorCode2) {
  ParseErrorCode2[ParseErrorCode2["InvalidSymbol"] = 1] = "InvalidSymbol";
  ParseErrorCode2[ParseErrorCode2["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
  ParseErrorCode2[ParseErrorCode2["PropertyNameExpected"] = 3] = "PropertyNameExpected";
  ParseErrorCode2[ParseErrorCode2["ValueExpected"] = 4] = "ValueExpected";
  ParseErrorCode2[ParseErrorCode2["ColonExpected"] = 5] = "ColonExpected";
  ParseErrorCode2[ParseErrorCode2["CommaExpected"] = 6] = "CommaExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBraceExpected"] = 7] = "CloseBraceExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBracketExpected"] = 8] = "CloseBracketExpected";
  ParseErrorCode2[ParseErrorCode2["EndOfFileExpected"] = 9] = "EndOfFileExpected";
  ParseErrorCode2[ParseErrorCode2["InvalidCommentToken"] = 10] = "InvalidCommentToken";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
  ParseErrorCode2[ParseErrorCode2["InvalidUnicode"] = 14] = "InvalidUnicode";
  ParseErrorCode2[ParseErrorCode2["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
  ParseErrorCode2[ParseErrorCode2["InvalidCharacter"] = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function modify(text, path11, value, options) {
  return setProperty(text, path11, value, options);
}
function applyEdits(text, edits) {
  let sortedEdits = edits.slice(0).sort((a, b) => {
    const diff = a.offset - b.offset;
    if (diff === 0) {
      return a.length - b.length;
    }
    return diff;
  });
  let lastModifiedOffset = text.length;
  for (let i = sortedEdits.length - 1; i >= 0; i--) {
    let e = sortedEdits[i];
    if (e.offset + e.length <= lastModifiedOffset) {
      text = applyEdit(text, e);
    } else {
      throw new Error("Overlapping edit");
    }
    lastModifiedOffset = e.offset;
  }
  return text;
}

// src/browserTools.ts
var stateFile = path9.join(os4.homedir(), ".opencode-gui", "browser-bridge.json");
function chooseOpenCodeConfigFile(dir, exists = fs7.existsSync) {
  const jsonc = path9.join(dir, "opencode.jsonc");
  if (exists(jsonc)) return jsonc;
  const json2 = path9.join(dir, "opencode.json");
  return exists(json2) ? json2 : jsonc;
}
function addBrowserPluginToConfig(source, pluginPath) {
  const current = source.trim() ? source : "{}\n";
  const errors = [];
  const config = parse3(current, errors);
  if (errors.length || !config || Array.isArray(config)) throw new Error("Cannot edit invalid OpenCode JSONC config");
  const plugins = config.plugins;
  if (plugins !== void 0 && !Array.isArray(plugins)) throw new Error("OpenCode plugins setting is not an array");
  const entries = plugins ?? [];
  if (entries.includes(pluginPath)) return current;
  return applyEdits(current, modify(current, ["plugins"], [...entries, pluginPath], {
    formattingOptions: { insertSpaces: true, tabSize: 2, eol: "\n" }
  }));
}
function readState() {
  try {
    const state = JSON.parse(fs7.readFileSync(stateFile, "utf8"));
    const url = new URL(state.url);
    if (url.protocol === "http:" && url.hostname === "127.0.0.1" && /^[a-f0-9]{64}$/.test(state.token)) return state;
  } catch {
  }
  return void 0;
}
async function health2(state = readState()) {
  if (!state) return false;
  try {
    const response = await fetch(new URL("/health", state.url), {
      headers: { authorization: `Bearer ${state.token}` },
      signal: AbortSignal.timeout(1e3)
    });
    return response.ok;
  } catch {
    return false;
  }
}
var BrowserTools = class {
  constructor(context) {
    this.context = context;
  }
  child;
  async enable() {
    const asset = path9.join(this.context.extensionPath, "browser-runtime", "plugin");
    const target = path9.join(this.context.globalStorageUri.fsPath, "browser-plugin");
    const configFile = chooseOpenCodeConfigFile(path9.join(os4.homedir(), ".config", "opencode"));
    if (!fs7.existsSync(path9.join(asset, "index.mjs"))) throw new Error("Bundled browser plugin is missing");
    const answer = await vscode8.window.showWarningMessage(
      `Enable Browser Tools in ${configFile}? This adds the local plugin to the global OpenCode config.`,
      { modal: true },
      "Enable Browser Tools"
    );
    if (answer !== "Enable Browser Tools") return;
    fs7.mkdirSync(target, { recursive: true });
    fs7.copyFileSync(path9.join(asset, "index.mjs"), path9.join(target, "index.mjs"));
    fs7.copyFileSync(path9.join(asset, "package.json"), path9.join(target, "package.json"));
    fs7.mkdirSync(path9.dirname(configFile), { recursive: true });
    const original = fs7.existsSync(configFile) ? fs7.readFileSync(configFile, "utf8") : "{}\n";
    const updated = addBrowserPluginToConfig(original, target.replace(/\\/g, "/"));
    if (updated !== original) fs7.writeFileSync(configFile, updated, "utf8");
    vscode8.window.showInformationMessage("Browser Tools enabled. Restart OpenCode, then start a new session to load the plugin.");
  }
  async start() {
    if (!await health2()) {
      const script = path9.join(this.context.extensionPath, "browser-runtime", "bridge", "main.cjs");
      if (!fs7.existsSync(script)) throw new Error("Bundled browser bridge is missing");
      if (this.child && this.child.exitCode === null) this.dispose();
      const allowPrivate = vscode8.workspace.getConfiguration("opencode-gui").get("browser.allowPrivateNetworks", false);
      let spawnError;
      const child = spawn7(process.execPath, [script], {
        env: {
          ...process.env,
          ELECTRON_RUN_AS_NODE: "1",
          OPENCODE_GUI_BROWSER_ALLOW_PRIVATE: allowPrivate ? "1" : "0"
        },
        stdio: ["ignore", "ignore", "ignore", "ipc"],
        windowsHide: true
      });
      child.on("error", (error) => {
        spawnError = error;
      });
      this.child = child;
      let ready = false;
      for (let i = 0; i < 100; i++) {
        if (spawnError) throw spawnError;
        if (await health2()) {
          ready = true;
          break;
        }
        if (child.exitCode !== null) break;
        await new Promise((resolve5) => setTimeout(resolve5, 100));
      }
      if (!ready) throw new Error("Browser bridge did not start");
    }
    const state = readState();
    if (!state) throw new Error("Browser bridge state is unavailable");
    const response = await fetch(new URL("/launch", state.url), {
      method: "POST",
      headers: { authorization: `Bearer ${state.token}` },
      signal: AbortSignal.timeout(15e3)
    });
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json();
        if (typeof body.error === "string") detail = `: ${body.error}`;
      } catch {
      }
      throw new Error(`Browser launch failed (${response.status})${detail}`);
    }
    vscode8.window.showInformationMessage("Browser Tools: isolated Chromium is running.");
  }
  async status() {
    const state = readState();
    if (!state || !await health2(state)) {
      vscode8.window.showInformationMessage("Browser Tools: bridge stopped. Run Start Browser Tools.");
      return;
    }
    try {
      const response = await fetch(new URL("/status", state.url), {
        headers: { authorization: `Bearer ${state.token}` },
        signal: AbortSignal.timeout(2e3)
      });
      const body = await response.json();
      vscode8.window.showInformationMessage(body.browser === "running" ? "Browser Tools: bridge and isolated Chromium are running." : "Browser Tools: bridge running, Chromium stopped. Run Start Browser Tools to launch it.");
    } catch {
      vscode8.window.showInformationMessage("Browser Tools: bridge running, browser state unavailable.");
    }
  }
  dispose() {
    const child = this.child;
    this.child = void 0;
    if (!child || child.exitCode !== null) return;
    const forceKill = () => {
      if (child.exitCode !== null) return;
      if (process.platform === "win32" && child.pid) {
        spawn7("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore", windowsHide: true });
      } else {
        child.kill("SIGKILL");
      }
    };
    try {
      if (child.connected) child.disconnect();
      else child.kill();
    } catch {
      forceKill();
    }
    const timer = setTimeout(forceKill, 4e3);
    timer.unref?.();
  }
};

// src/extension.ts
async function activate(context) {
  const browserTools = new BrowserTools(context);
  context.subscriptions.push(browserTools);
  for (const [command, action] of [
    ["opencode-gui.browserEnable", () => browserTools.enable()],
    ["opencode-gui.browserStart", () => browserTools.start()],
    ["opencode-gui.browserStatus", () => browserTools.status()]
  ]) {
    context.subscriptions.push(vscode9.commands.registerCommand(command, async () => {
      try {
        await action();
      } catch (error) {
        vscode9.window.showWarningMessage(`Browser Tools: ${formatError(error)}`);
      }
    }));
  }
  const rawDir = vscode9.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const workspaceDir = rawDir ? normalizeDir(rawDir) : void 0;
  const statusBar = vscode9.window.createStatusBarItem(vscode9.StatusBarAlignment.Right, 100);
  statusBar.text = "$(comment-discussion) OpenCode GUI: \u2026";
  statusBar.tooltip = "OpenCode GUI";
  statusBar.command = "opencode-gui.openPanel";
  statusBar.show();
  context.subscriptions.push(statusBar);
  const provider = new ChatViewProvider(
    context.extensionUri,
    workspaceDir,
    context.globalState,
    (label) => {
      statusModel = label ?? "";
      renderStatus(lastOnline, lastDetail);
    },
    context.globalStorageUri
  );
  context.subscriptions.push(vscode9.window.registerWebviewViewProvider(VIEW_ID, provider));
  let lastOnline = false;
  let lastDetail = "OpenCode GUI";
  let statusModel = "";
  function renderStatus(online, detail) {
    lastOnline = online;
    lastDetail = detail;
    if (online) {
      const modelSuffix = statusModel ? ` \xB7 ${statusModel}` : "";
      statusBar.text = `$(comment-discussion) OpenCode GUI: v${statusVersion}${modelSuffix}`;
      statusBar.tooltip = statusModel ? `${detail}
Model: ${statusModel}` : detail;
      statusBar.backgroundColor = void 0;
    } else {
      statusBar.text = "$(comment-discussion) OpenCode GUI: offline";
      statusBar.tooltip = `${detail} \u2014 run "OpenCode GUI: Reconnect".`;
      statusBar.backgroundColor = new vscode9.ThemeColor("statusBarItem.errorBackground");
    }
  }
  let statusVersion = "?";
  async function refreshStatus() {
    const s = await getServerStatus();
    statusVersion = s.version ?? "?";
    renderStatus(s.status === "online", s.detail);
  }
  context.subscriptions.push(
    vscode9.commands.registerCommand("opencode-gui.reconnect", async () => {
      disposeClient();
      await refreshStatus();
    })
  );
  context.subscriptions.push(
    vscode9.commands.registerCommand("opencode-gui.restartServer", async () => {
      try {
        const info = await restartService();
        statusVersion = info.version;
        renderStatus(true, `Connected to OpenCode v${info.version} at ${info.url}`);
        vscode9.window.showInformationMessage(`OpenCode GUI: server restarted (v${info.version}).`);
      } catch (err) {
        renderStatus(false, `Restart failed: ${formatError(err)}`);
        vscode9.window.showWarningMessage(`OpenCode GUI: restart failed: ${formatError(err)}`);
      }
    })
  );
  context.subscriptions.push(
    vscode9.commands.registerCommand("opencode-gui.openPanel", async () => {
      await vscode9.commands.executeCommand(`${VIEW_ID}.focus`).then(
        () => void 0,
        () => vscode9.window.showInformationMessage("OpenCode GUI: open the sidebar and pick OpenCode GUI > Chat.")
      );
    })
  );
  context.subscriptions.push(
    vscode9.commands.registerCommand("opencode-gui.addSelection", async () => {
      const editor = vscode9.window.activeTextEditor;
      if (!editor) {
        vscode9.window.showWarningMessage("OpenCode GUI: no active editor selection.");
        return;
      }
      const sel = editor.selection;
      const text = editor.document.getText(sel);
      if (!text) {
        vscode9.window.showWarningMessage("OpenCode GUI: selection is empty.");
        return;
      }
      const payload = {
        file: editor.document.fileName,
        startLine: sel.start.line + 1,
        endLine: sel.end.line + 1,
        text: text.slice(0, SELECTION_MAX_CHARS)
      };
      provider.postSelection(payload);
    })
  );
  const stopEvents = startEventStream(
    (event) => routeEvent(provider, event),
    (err, context2, failures) => diagError(`${context2}[x${failures}]`, err)
  );
  context.subscriptions.push({ dispose: stopEvents });
  const attentionTimer = setInterval(() => {
    void provider.pollAttention();
    void provider.refreshLiveSessions();
  }, ATTENTION_POLL_MS);
  context.subscriptions.push({ dispose: () => clearInterval(attentionTimer) });
  await refreshStatus();
  await provider.refreshSessions();
}
function deactivate() {
  disposeClient();
}
function lastAssistantText(messages) {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (!message || message.type !== "assistant" || !Array.isArray(message.content)) {
      continue;
    }
    const text = message.content.filter((part) => part && part.type === "text" && typeof part.text === "string").map((part) => part.text.trim()).filter(Boolean).join("\n\n");
    if (text) {
      return text;
    }
  }
  return "";
}
var ChatViewProvider = class {
  constructor(extensionUri, workspaceDir, store, onModel, storageUri) {
    this.extensionUri = extensionUri;
    this.workspaceDir = workspaceDir;
    this.store = store;
    this.onModel = onModel;
    setDiagStorage(storageUri);
    this.auth = new AuthController({
      post: (msg) => this.post(msg),
      workspaceDir,
      onAuthChanged: () => this.refreshAuthCatalogs(),
      openExternal: async (url) => {
        await vscode9.env.openExternal(vscode9.Uri.parse(url));
      }
    });
  }
  view;
  /** Selected session. Public because the request handlers read and move it. */
  sessionID;
  previewCache = /* @__PURE__ */ new Map();
  /** Message-content index behind the archive search; built on the first query. */
  searchIndex;
  /** Drops identical history reposts (#16); reset when the webview reloads. */
  historyGate = new HistoryPostGate();
  /** Stop file of the answer being spoken; absent when nothing is ducking. */
  voiceStopFile;
  /** Microphone recorder: one take at a time, killed when the panel closes. */
  dictation = new DictationRecorder();
  /** Provider-connect flows (oauth / CLI command) live in AuthController. */
  auth;
  get currentSessionID() {
    return this.sessionID;
  }
  storedModel() {
    const m = this.store.get("opencode-gui.lastModel");
    return m && typeof m.providerID === "string" && typeof m.id === "string" ? m : void 0;
  }
  storedAgent() {
    return BUILD_AGENT;
  }
  /** Persists the picked model so the next session starts on it. */
  async rememberModel(model) {
    await this.store.update("opencode-gui.lastModel", model);
  }
  /** Persists the picked agent so the next session starts on it. */
  async rememberAgent(agent) {
    await this.store.update("opencode-gui.lastAgent", agent);
  }
  /** Drops the cached first-message preview of a session that no longer exists. */
  forgetPreview(sessionID) {
    this.previewCache.delete(sessionID);
  }
  /** Creates a session with persisted model/agent prefs applied. De-dupes create+switch. */
  async createSessionWithStoredPrefs() {
    if (!this.workspaceDir) {
      throw new Error("Open a folder first.");
    }
    const created = await createSession(this.workspaceDir, void 0, this.storedModel());
    const agent = this.storedAgent();
    if (agent) {
      try {
        await switchSessionAgent(created.id, agent);
      } catch (err) {
        diagError("switchAgent.stored", err);
      }
    }
    return created.id;
  }
  /** Providers + model catalogs change together (auth events) — refresh as one unit. */
  async refreshAuthCatalogs() {
    await this.refreshProviders();
    await this.sendCatalogs();
  }
  post(message) {
    diag(">", message);
    void this.view?.webview.postMessage(message);
  }
  /**
   * Voice answers: speak a short summary once the turn is over.
   *
   * Only for the chat on screen, and only when the toggle is on. Every failure
   * here is silent by design - a broken voice must not touch the conversation.
   */
  onTurnIdle(sessionID) {
    if (sessionID !== this.sessionID || !voiceAnswersEnabled()) {
      return;
    }
    void this.speakAnswer(sessionID);
  }
  async speakAnswer(sessionID) {
    try {
      const messages = await listMessages(sessionID);
      const answer = lastAssistantText(messages);
      if (!answer) {
        return;
      }
      const { spoken } = extractVoiceBlock(answer);
      let text = spoken;
      if (!text) {
        text = extractVoiceBlock(await generateText(summarizePrompt(answer))).visible.trim();
      }
      if (!text) {
        return;
      }
      const speech = await synthesizeSpeech(text, this.workspaceDir);
      const uri = this.view?.webview.asWebviewUri(vscode9.Uri.file(speech.file)).toString();
      if (!uri) {
        return;
      }
      this.finishVoice();
      const stopFile = speech.file.replace(/\.mp3$/i, ".stop");
      this.voiceStopFile = stopFile;
      duckOtherAudio(stopFile, this.workspaceDir);
      this.post({ type: "voiceAudio", uri });
    } catch (err) {
      diagError("voice", err);
    }
  }
  /** The spoken answer is over: restore the volumes the ducker lowered. */
  finishVoice() {
    const stopFile = this.voiceStopFile;
    this.voiceStopFile = void 0;
    if (!stopFile) {
      return;
    }
    try {
      fs8.writeFileSync(stopFile, "stop");
    } catch {
    }
  }
  postSelection(payload) {
    this.post({ type: "selection", ...payload });
  }
  /**
   * Webview URL for a file the panel wants to render (markdown image, spoken
   * answer). The panel's `localResourceRoots` includes the workspace, so the
   * URL loads under `img-src ${webview.cspSource}` without loosening the CSP.
   */
  mediaUri(fsPath) {
    try {
      return this.view?.webview.asWebviewUri(vscode9.Uri.file(fsPath)).toString() || void 0;
    } catch {
      return void 0;
    }
  }
  /**
   * Workspace search by base name — the fallback when a chat reference does not
   * exist at the path as written (agent quoting a path from another root, or a
   * bare `SKILL.md`). VS Code's own index does the walking, so it stays cheap.
   */
  async findWorkspaceFiles(name) {
    if (!this.workspaceDir) {
      return [];
    }
    const escaped = name.replace(/[\\*?[\]{}()!+@]/g, (c) => `\\${c}`);
    const uris = await vscode9.workspace.findFiles(`**/${escaped}`, "**/node_modules/**", 20);
    return uris.map((u) => path10.relative(this.workspaceDir, u.fsPath)).sort((a, b) => a.length - b.length || a.localeCompare(b));
  }
  async refreshSessions() {
    if (!this.workspaceDir) {
      this.post({ type: "error", message: "Open a folder first \u2014 sessions are scoped to a workspace directory." });
      return;
    }
    try {
      const sessions = await listSessions(this.workspaceDir);
      const topLevel = sessions.filter((s) => !s.parentID);
      this.post({ type: "sessions", sessions: topLevel.map(sessionToView) });
      this.knownSessionIDs = topLevel.map((s) => s.id);
      for (const s of sessions) {
        if (s.parentID) {
          this.childParents.set(s.id, s.parentID);
        }
      }
      void this.fillPreviews(topLevel.map((s) => s.id));
      void this.pollAttention();
    } catch (err) {
      this.post({ type: "error", message: `Failed to list sessions: ${formatError(err)}` });
    }
  }
  /** Content half of the archive search (see sessionSearch.ts). */
  searchSessions(query) {
    if (!this.workspaceDir) {
      return Promise.resolve([]);
    }
    const directory = this.workspaceDir;
    this.searchIndex ??= new SessionSearchIndex({
      loadSessions: () => listSessions(directory),
      loadMessages: (sessionID) => listMessages(sessionID, { full: true })
    });
    return this.searchIndex.search(query);
  }
  /**
   * Attention sweep (mirrors the upstream TUI tab logic): live events cover
   * questions/permissions created while we watch, but anything created earlier
   * (another client, panel closed, stream gap) would never outline its tab.
   * So poll form.list/permission.list for non-active sessions and re-emit the
   * same asked-messages — the webview marks background tabs unread (idempotent).
   */
  knownSessionIDs = [];
  lastAttentionSweep = 0;
  async pollAttention() {
    const now = Date.now();
    if (now - this.lastAttentionSweep < ATTENTION_POLL_MS) {
      return;
    }
    this.lastAttentionSweep = now;
    const current = this.sessionID;
    let sweepFailures = 0;
    for (const id of this.knownSessionIDs.slice(0, ATTENTION_MAX_SESSIONS)) {
      if (id === current) {
        continue;
      }
      try {
        const forms = await listForms(id);
        if (forms.length > 0) {
          this.post({ type: "formAsked", form: formToView(forms[0]) });
          continue;
        }
      } catch {
        sweepFailures++;
        continue;
      }
      try {
        const perms = await listPermissions(id);
        if (perms.length > 0) {
          this.post({ type: "permissionAsked", permission: permissionToView(perms[0]) });
        }
      } catch {
        sweepFailures++;
      }
    }
    if (sweepFailures > 0) {
      diagError("attention.sweep", new Error(`${sweepFailures} background sessions unreadable`));
    }
  }
  /** First user message per session for human-readable labels (cached; first message is append-only). */
  async fillPreviews(ids) {
    let previewFailures = 0;
    for (const id of ids.slice(0, PREVIEW_MAX_SESSIONS)) {
      if (this.previewCache.has(id)) {
        continue;
      }
      try {
        const first = await firstUserMessage(id);
        if (first && first.type === "user" && first.text.trim()) {
          const preview = first.text.replace(/\s+/g, " ").slice(0, PREVIEW_MAX_CHARS);
          this.previewCache.set(id, preview);
          this.post({ type: "sessionPreview", sessionID: id, preview });
        }
      } catch {
        previewFailures++;
      }
    }
    if (previewFailures > 0) {
      diagError("session.previews", new Error(`${previewFailures} previews unreadable`));
    }
  }
  async refreshCurrent() {
    const sessionID = this.sessionID;
    if (!sessionID) {
      return;
    }
    try {
      const messages = await listMessages(sessionID, { full: true });
      const views = messages.map(messageToView).filter((m) => m !== null);
      const compactions = countCompactions(messages);
      if (messages.some(hasSubagentCall)) {
        this.scheduleSubagentRefresh();
      }
      if (!this.historyGate.accept({ sessionID, compactions, views })) {
        return;
      }
      this.post({
        type: "messages",
        sessionID,
        messages: views,
        compactions
      });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load messages: ${formatError(err)}` });
    }
  }
  // --- Subagents -------------------------------------------------------------
  //
  // A subagent call spawns a real child session. The panel renders that child
  // inside the parent's card, so the child is NOT a tab: `refreshSessions`
  // already asks the server for top-level chats only. What is left for the host
  // is to know which sessions are children (to route their events and their
  // permission asks into the parent) and to ship their transcripts to the card.
  /** childID -> parentID, for the chats this panel has looked at. */
  childParents = /* @__PURE__ */ new Map();
  /** Rendered children, kept so a finished child is not refetched forever. */
  subagentCache = /* @__PURE__ */ new Map();
  /** What the webview already has, so a refresh only posts what changed. */
  subagentSent = /* @__PURE__ */ new Map();
  subagentSyncSession;
  subagentForceFull = false;
  subagentTimer;
  subagentDisposed = { closed: false };
  /** True when `sessionID` is a child of the chat on screen. */
  isChildSession(sessionID) {
    return this.sessionID !== void 0 && this.childParents.get(sessionID) === this.sessionID;
  }
  /** Parent of a child session, whether or not it is the chat on screen. */
  childParent(sessionID) {
    return this.childParents.get(sessionID);
  }
  /** Children of one chat known to this panel. */
  childIDsOf(parentID) {
    const ids = [];
    for (const [child, parent] of this.childParents) {
      if (parent === parentID) {
        ids.push(child);
      }
    }
    return ids;
  }
  /**
   * A child session was just announced. Its events arrive before any list
   * refresh would have told us about it, so remember the link right away and
   * ask for a card refresh.
   */
  noteChildSession(parentID, childID) {
    if (!parentID || !childID) {
      return;
    }
    this.childParents.set(childID, parentID);
    if (parentID === this.sessionID) {
      this.scheduleSubagentRefresh();
    }
  }
  /**
   * Coalesce card refreshes. `full` (a reloaded webview, a switched chat) must
   * survive the coalescing window, hence the sticky flag.
   */
  scheduleSubagentRefresh(full = false) {
    this.subagentForceFull = this.subagentForceFull || full;
    if (this.subagentTimer) {
      return;
    }
    this.subagentTimer = setTimeout(() => {
      this.subagentTimer = void 0;
      const force = this.subagentForceFull;
      this.subagentForceFull = false;
      void this.refreshSubagents(force);
    }, SUBAGENT_REFRESH_MS);
  }
  /** Cancels a pending card refresh (the panel or the extension is going away). */
  disposeSubagents() {
    this.subagentDisposed.closed = true;
    if (this.subagentTimer) {
      clearTimeout(this.subagentTimer);
      this.subagentTimer = void 0;
    }
  }
  /**
   * Forget every card the panel was told about.
   *
   * The webview drops its cards on `sessionSelected` (they belong to the chat
   * that spawned them) and on a reload. This host-side memory of "what was
   * already sent" does not travel with it: without this reset the first sweep
   * after coming back finds every child unchanged, posts nothing, and the chat
   * reopens with no strip and no cards — a swarm can be running with the panel
   * showing silence.
   */
  resetSubagentCards() {
    this.subagentSent.clear();
    this.subagentCache.clear();
    this.subagentSyncSession = void 0;
    this.subagentForceFull = true;
  }
  // --- Who is working ---------------------------------------------------------
  //
  // The tab bar animates a chat while it runs, but a chat whose own turn ended
  // can still have a subagent working in a child session. Those runs are
  // separate sessions, so their `execution` events carry the child's id and no
  // tab matches: the snake never started while work was going on (live report
  // 2026-11-21). The host therefore answers one question per chat — "does it have
  // live work, its own or its children's" — and the panel only renders it.
  /** Sessions the server reports as mid-run right now. */
  liveSessions = /* @__PURE__ */ new Set();
  /** What the panel was last told per chat, so the flag is posted on change. */
  tabBusy = /* @__PURE__ */ new Map();
  /** The chat a session belongs to: itself, or the root of its child links. */
  chatOf(sessionID) {
    let id = sessionID;
    for (let depth = 0; depth < 8; depth++) {
      const parent = this.childParents.get(id);
      if (!parent) {
        return id;
      }
      id = parent;
    }
    return id;
  }
  /** The server said this session started or finished a run. */
  noteSessionLive(sessionID, live) {
    if (!sessionID) {
      return;
    }
    if (live) {
      this.liveSessions.add(sessionID);
    } else {
      this.liveSessions.delete(sessionID);
    }
    this.publishTabBusy();
  }
  /**
   * Rebuild the live set from the server. Events only cover runs the panel saw
   * start, so a run that began before the panel opened (or during a stream gap)
   * would otherwise leave its tab silent.
   */
  async refreshLiveSessions() {
    if (!this.workspaceDir) {
      return;
    }
    try {
      const sessions = await listWorkspaceSessions(this.workspaceDir);
      this.liveSessions.clear();
      for (const session of sessions) {
        if (session.parentID) {
          this.childParents.set(session.id, session.parentID);
        }
        if (isBusySession(session)) {
          this.liveSessions.add(session.id);
        }
      }
      this.publishTabBusy();
    } catch (err) {
      diagError("live sessions", err);
    }
  }
  /** One flag per chat, posted only when it flips. */
  publishTabBusy() {
    const next = /* @__PURE__ */ new Set();
    for (const id of this.liveSessions) {
      next.add(this.chatOf(id));
    }
    for (const chat of next) {
      if (this.tabBusy.get(chat) !== true) {
        this.tabBusy.set(chat, true);
        this.post({ type: "tabBusy", sessionID: chat, busy: true });
      }
    }
    for (const chat of [...this.tabBusy.keys()]) {
      if (!next.has(chat)) {
        this.tabBusy.delete(chat);
        this.post({ type: "tabBusy", sessionID: chat, busy: false });
      }
    }
  }
  /**
   * Post the child sessions of the visible chat to the panel.
   *
   * Only changed cards are posted — a running child rewrites its step list on
   * every tool call, which would otherwise repost every finished sibling too.
   */
  async refreshSubagents(full = false) {
    const parentID = this.sessionID;
    if (this.subagentDisposed.closed || !parentID || !this.workspaceDir) {
      return;
    }
    if (this.subagentSyncSession !== parentID) {
      this.subagentSyncSession = parentID;
      this.subagentSent.clear();
      this.subagentCache.clear();
      for (const [child, parent] of [...this.childParents]) {
        if (parent !== parentID) {
          this.childParents.delete(child);
        }
      }
      full = true;
    }
    try {
      const children = (await listChildSessions(this.workspaceDir, parentID)).slice(0, SUBAGENT_MAX_CHILDREN);
      const alive = new Set(children.map((c) => c.id));
      for (const child of children) {
        this.childParents.set(child.id, parentID);
      }
      for (const id of [...this.subagentCache.keys()]) {
        if (!alive.has(id)) {
          this.subagentCache.delete(id);
        }
      }
      const views = [];
      for (const child of children) {
        const cached = this.subagentCache.get(child.id);
        if (cached && cached.status !== "running" && !isBusySession(child)) {
          views.push(cached);
          continue;
        }
        const view = subagentToView(child, await listMessages(child.id));
        this.subagentCache.set(child.id, view);
        views.push(view);
      }
      const changed = [];
      for (const view of views) {
        const serialized = JSON.stringify(view);
        if (!full && this.subagentSent.get(view.sessionID) === serialized) {
          continue;
        }
        this.subagentSent.set(view.sessionID, serialized);
        changed.push(view);
      }
      if (changed.length > 0) {
        this.post({ type: "subagents", sessionID: parentID, items: changed });
      }
    } catch (err) {
      diagError("subagents", err);
    }
  }
  async refreshPermissions() {
    const sessionID = this.sessionID;
    if (!sessionID) {
      return;
    }
    try {
      const own = await listPermissions(sessionID);
      const fromChildren = await this.childPending(sessionID, listPermissions);
      this.post({
        type: "permissions",
        sessionID,
        permissions: [...own, ...fromChildren].map(permissionToView)
      });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load permissions: ${formatError(err)}` });
    }
  }
  async refreshForms() {
    const sessionID = this.sessionID;
    if (!sessionID) {
      return;
    }
    try {
      const own = await listForms(sessionID);
      const fromChildren = await this.childPending(sessionID, listForms);
      this.post({ type: "forms", sessionID, forms: [...own, ...fromChildren].map(formToView) });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load questions: ${formatError(err)}` });
    }
  }
  /**
   * Pending items of the chat's own children, restamped with the parent's id so
   * they render (and get answered) in the chat that spawned them. Answering goes
   * by request id, so the restamp only affects where the card is shown.
   */
  async childPending(parentID, fetch2) {
    const children = this.childIDsOf(parentID).slice(0, SUBAGENT_MAX_CHILDREN);
    const results = await Promise.all(
      children.map(async (child) => {
        try {
          const items = await fetch2(child);
          return items.map((item) => ({ ...item, sessionID: parentID }));
        } catch {
          return [];
        }
      })
    );
    return results.flat();
  }
  async refreshProviders() {
    try {
      const list = await listIntegrations(this.workspaceDir);
      const activeIDs = await listCredentials().then((rows) => new Set(rows.filter((r) => r.active).map((r) => r.id))).catch(() => /* @__PURE__ */ new Set());
      const providers = list.map((i) => {
        const view = integrationToView(i);
        return {
          ...view,
          connections: view.connections.map(
            (c) => c.kind === "credential" && c.id ? { ...c, active: activeIDs.has(c.id) } : c
          )
        };
      });
      this.post({ type: "providers", providers, balanceProviders: supportedBalanceProviders() });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load providers: ${formatError(err)}` });
    }
  }
  async refreshDiff() {
    if (!this.sessionID) {
      return;
    }
    try {
      const files = await getSessionDiff(this.sessionID);
      this.post({ type: "diff", sessionID: this.sessionID, files });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load diff: ${formatError(err)}` });
    }
  }
  /** Opens VS Code's own side-by-side editor instead of printing a raw patch in the chat. */
  async openSessionDiff(file) {
    const sessionID = this.sessionID;
    const dir = this.workspaceDir;
    if (!sessionID || !dir || path10.isAbsolute(file)) {
      return;
    }
    const absolute = path10.resolve(dir, file);
    const relative3 = path10.relative(dir, absolute);
    if (relative3.startsWith("..") || path10.isAbsolute(relative3)) {
      return;
    }
    try {
      const diff = (await getSessionDiff(sessionID)).find((entry) => entry.file === file);
      if (!diff) {
        return;
      }
      const exists = fs8.existsSync(absolute);
      const current = exists ? await fs8.promises.readFile(absolute, "utf8") : "";
      const original = diff.status === "added" ? "" : restoreOriginalFromPatch(current, diff.patch);
      const left = await vscode9.workspace.openTextDocument({ content: original });
      const right = exists ? vscode9.Uri.file(absolute) : (await vscode9.workspace.openTextDocument({ content: "" })).uri;
      await vscode9.commands.executeCommand("vscode.diff", left.uri, right, `\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u044F: ${file}`, { preview: false });
    } catch (err) {
      this.post({ type: "error", message: `Cannot open diff for ${file}: ${formatError(err)}` });
    }
  }
  async refreshSessionModel() {
    if (!this.sessionID) {
      this.onModel(void 0);
      return;
    }
    try {
      const info = await getSession(this.sessionID);
      const model = info.model ?? null;
      this.post({ type: "sessionModel", sessionID: this.sessionID, model, agent: info.agent ?? null });
      this.onModel(model ? `${model.providerID}/${model.id}` : void 0);
    } catch {
    }
  }
  resolveWebviewView(webviewView) {
    this.view = webviewView;
    this.subagentDisposed.closed = false;
    webviewView.webview.options = {
      enableScripts: true,
      // The panel is a single inline bundle; only the bundle and the open
      // workspace may be loaded from disk. The workspace root is needed for
      // markdown images the agent saved (and for the spoken answer's mp3):
      // the host hands the panel `asWebviewUri` URLs for those files.
      localResourceRoots: [
        vscode9.Uri.joinPath(this.extensionUri, "webview-dist"),
        ...(vscode9.workspace.workspaceFolders ?? []).map((f) => f.uri)
      ]
    };
    webviewView.webview.html = this.getHtml(webviewView.webview);
    webviewView.onDidDispose(() => {
      this.view = void 0;
      this.dictation.cancel();
      this.disposeSubagents();
    });
    webviewView.webview.onDidReceiveMessage((msg) => {
      diag("<", msg);
      void this.handleRequest(msg).catch((err) => {
        this.post({ type: "error", message: formatError(err) });
      });
    });
  }
  async sendCatalogs() {
    try {
      const { models, defaultModel: fallback, agents } = await loadCatalogs({
        listModels: () => listModels(this.workspaceDir),
        getDefaultModel: () => getDefaultModel(this.workspaceDir),
        listAgents: () => listAgents(this.workspaceDir)
      });
      this.post({
        type: "catalogs",
        models: models.map(modelToView),
        defaultModel: fallback ? { providerID: fallback.providerID, id: fallback.id } : null,
        agents: agents.filter((a) => !a.hidden && (a.mode === "primary" || a.mode === "all")).map((a) => ({ id: a.id, name: a.name || a.id })),
        storedModel: this.storedModel() ?? null,
        storedAgent: this.storedAgent() ?? null
      });
    } catch (err) {
      this.post({ type: "error", message: `Failed to load models: ${formatError(err)}` });
    }
  }
  /** Webview request routing: 35 types, one handler module per zone (src/handlers). */
  async handleRequest(msg) {
    if (msg.type === "ready") {
      this.historyGate.reset();
    }
    await dispatchRequest(this, msg);
  }
  getHtml(webview) {
    const candidates = [
      // Packaged vsix layout.
      path10.join(this.extensionUri.fsPath, "webview-dist", "index.html"),
      // Monorepo dev layout (F5 with extensionDevelopmentPath=packages/extension).
      path10.join(this.extensionUri.fsPath, "..", "..", "webview", "dist", "index.html"),
      // Legacy dev layout.
      path10.join(
        vscode9.Uri.joinPath(this.extensionUri, "packages", "webview", "dist", "index.html").fsPath
      )
    ];
    for (const p of candidates) {
      try {
        if (fs8.existsSync(p)) {
          const raw = fs8.readFileSync(p, "utf8");
          const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${webview.cspSource} 'unsafe-inline'; style-src ${webview.cspSource} 'unsafe-inline'; img-src ${webview.cspSource} data: blob: https://media.pollinations.ai; media-src ${webview.cspSource} data: https://media.pollinations.ai; font-src ${webview.cspSource} data:;">`;
          return raw.replace(/<head>/i, `<head>${csp}`);
        }
      } catch {
      }
    }
    return `<!DOCTYPE html><html><head><meta charset="UTF-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
      <style>body{font-family:var(--vscode-font-family);padding:16px;color:var(--vscode-foreground)}</style>
      </head><body>
      <h3>OpenCode GUI</h3>
      <p>Webview bundle not built yet. Run <code>npm run build -w packages/webview</code> in <code>ByMS</code>.</p>
      </body></html>`;
  }
};
export {
  ChatViewProvider,
  activate,
  deactivate,
  lastAssistantText
};
//# sourceMappingURL=extension.js.map
