window.__ModuleLoader__.load({
	id: "dsh-codex-connect",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		// src/speed-mode-contract.ts
		/** Node-free contract for explicit conversation speed selection. */
		const OPENAI_CODEX_SPEED_MODE_PATH = "/plugins/dsh-openai-codex/speed-mode";
		function readConversationSpeed(value, model) {
			if (!record$1(value) || typeof value["generation"] !== "string" || !/^[A-Za-z0-9_-]{1,80}$/u.test(value["generation"]) || !Number.isSafeInteger(value["revision"]) || Number(value["revision"]) < 0 || !isOpenAICodexSpeedMode(value["mode"]) || value["model"] !== model || typeof value["modelSupported"] !== "boolean" || value["eligibility"] !== "unknown" || typeof value["hasAccount"] !== "boolean" || typeof value["selectionAvailable"] !== "boolean") return void 0;
			return value;
		}
		function isOpenAICodexSpeedMode(value) {
			return value === "standard" || value === "fast" || value === "ultrafast";
		}
		function record$1(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		/** Preserve an optional new-session preference until settings layers have merged. */
		function parseOpenAICodexSpeedDefault(value) {
			if (value === void 0 || value === null || isOpenAICodexSpeedMode(value)) return value;
			throw new TypeError("OpenAI Codex new-session speed must be standard, fast, ultrafast, null or omitted");
		}
		// src/reasoning-contract.ts
		/** Optional profile reasoning policy; model support remains owned by the Host adapter. */
		const OPENAI_CODEX_REASONING_EFFORTS = [
			"off",
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		];
		/** Preserve null masks until settings layers have merged; omission retains provider behavior. */
		function parseOpenAICodexReasoningEffort(value) {
			if (value === void 0 || value === null) return value;
			if (typeof value !== "string" || !OPENAI_CODEX_REASONING_EFFORTS.some((effort) => effort === value)) throw new TypeError("OpenAI Codex reasoningEffort must be off, minimal, low, medium, high, xhigh, max, null or omitted");
			return value;
		}
		// src/settings-contract.ts
		/** Node-free settings contract shared by the Host plugin and browser card. */
		/** Stable Harness settings namespace owned by this plugin. */
		const OPENAI_CODEX_SETTINGS_NAMESPACE = "llm-openai-codex";
		/** Suggested local HTTP proxy shown by the settings UI; it is never enabled by default. */
		const DEFAULT_OPENAI_CODEX_PROXY_URL = "http://127.0.0.1:7890";
		/** Validate an optional bounded ASCII image route model hint. */
		function isValidOpenAICodexImageModelHint(value) {
			return typeof value === "string" && (value === "" || /^(?=.{1,128}$)[A-Za-z0-9][A-Za-z0-9._-]*$/u.test(value));
		}
		/**
		* Normalize the credential-free HTTP proxy URL accepted by Codex Connect.
		* Paths, query strings, fragments, and embedded credentials are rejected so
		* the value remains an origin rather than an opaque request target.
		*/
		function normalizeOpenAICodexProxyUrl(value) {
			if (typeof value !== "string" || value.trim().length === 0) return void 0;
			try {
				const parsed = new URL(value.trim());
				if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return void 0;
				if (parsed.username !== "" || parsed.password !== "") return void 0;
				if (parsed.pathname !== "/" || parsed.search !== "" || parsed.hash !== "") return void 0;
				if (parsed.hostname.length === 0) return void 0;
				if (parsed.port !== "" && (!/^\d+$/u.test(parsed.port) || Number(parsed.port) < 1 || Number(parsed.port) > 65535)) return void 0;
				return parsed.origin;
			} catch {
				return;
			}
		}
		/** Whether a value is a supported, canonical HTTP(S) proxy origin. */
		function isValidOpenAICodexProxyUrl(value) {
			return normalizeOpenAICodexProxyUrl(value) !== void 0;
		}
		/**
		* Whether a value is a bounded per-model context-window override map. Keys
		* are nonempty, unpadded model ids; values are positive safe integers or null
		* to restore that model's catalog default. The Host also checks catalog
		* membership and the model-specific configuration ceiling.
		*/
		function isValidOpenAICodexContextWindowOverrides(value) {
			if (!isRecord$2(value)) return false;
			const entries = Object.entries(value);
			if (entries.length > 256) return false;
			return entries.every(([modelId, window]) => modelId.length > 0 && modelId.trim() === modelId && (window === null || typeof window === "number" && Number.isSafeInteger(window) && window > 0));
		}
		/** Preserve per-model null masks until the Host has merged its settings layers. */
		function parseOpenAICodexContextWindowOverrides(value) {
			if (value === void 0 || value === null) return void 0;
			if (!isValidOpenAICodexContextWindowOverrides(value)) throw new TypeError("OpenAI Codex contextWindowOverrides must contain at most 256 nonempty model ids with positive safe-integer token budgets or null resets");
			return { ...value };
		}
		/** Resolve merged settings; whole-map or per-model null masks use catalog defaults. */
		function resolveOpenAICodexContextWindowOverrides(value) {
			const overrides = parseOpenAICodexContextWindowOverrides(value);
			if (overrides === void 0) return void 0;
			return Object.fromEntries(Object.entries(overrides).filter((entry) => entry[1] !== null));
		}
		Object.freeze({
			models: void 0,
			reasoningEffort: void 0,
			enableProxy: false,
			proxyUrl: DEFAULT_OPENAI_CODEX_PROXY_URL,
			contextWindowOverrides: void 0,
			enableSearch: false,
			enableReserveFallback: false,
			enableNewSessionFastMode: false,
			newSessionSpeedMode: void 0,
			newSubagentSpeedMode: void 0,
			enableNewSubagentFastMode: false,
			enableNativeCompaction: false,
			enableMediaTools: false,
			enableDaybreakBlue: false,
			enableImageTool: false,
			enableImageGeneration: false,
			imageModelHint: "",
			autoReviewDisclosureAcknowledged: false,
			enableAutoReview: false,
			searchModel: "gpt-5.6-sol",
			searchMode: "cached",
			searchContextSize: "medium",
			searchMaxOutputTokens: 1e4
		});
		function isRecord$2(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		/** Narrow the redacted settings wire payload before it enters React state. */
		function decodeOpenAICodexSettings(value) {
			if (!isRecord$2(value)) return void 0;
			const newSessionSpeedMode = value["newSessionSpeedMode"];
			const newSubagentSpeedMode = value["newSubagentSpeedMode"];
			for (const speed of [newSessionSpeedMode, newSubagentSpeedMode]) if (speed !== void 0 && speed !== null && speed !== "standard" && speed !== "fast" && speed !== "ultrafast") return void 0;
			const reasoningEffort = value["reasoningEffort"];
			if (reasoningEffort !== void 0 && reasoningEffort !== null && (typeof reasoningEffort !== "string" || !OPENAI_CODEX_REASONING_EFFORTS.some((effort) => effort === reasoningEffort))) return void 0;
			const models = value["models"];
			const enableProxy = value["enableProxy"];
			const proxyUrl = value["proxyUrl"];
			const contextWindowOverrides = value["contextWindowOverrides"];
			const enableSearch = value["enableSearch"];
			const enableReserveFallback = value["enableReserveFallback"];
			const enableNewSessionFastMode = value["enableNewSessionFastMode"];
			const enableNewSubagentFastMode = value["enableNewSubagentFastMode"];
			const enableNativeCompaction = value["enableNativeCompaction"];
			const enableMediaTools = value["enableMediaTools"];
			const enableDaybreakBlue = value["enableDaybreakBlue"];
			const enableImageTool = value["enableImageTool"];
			const enableImageGeneration = value["enableImageGeneration"];
			const imageModelHint = value["imageModelHint"];
			const autoReviewDisclosureAcknowledged = value["autoReviewDisclosureAcknowledged"];
			const enableAutoReview = value["enableAutoReview"];
			const searchModel = value["searchModel"];
			const searchMode = value["searchMode"];
			const searchContextSize = value["searchContextSize"];
			const searchMaxOutputTokens = value["searchMaxOutputTokens"];
			if (models !== void 0 && (!Array.isArray(models) || models.some((model) => typeof model !== "string"))) return void 0;
			if (enableProxy !== void 0 && typeof enableProxy !== "boolean") return void 0;
			if (proxyUrl !== void 0 && (typeof proxyUrl !== "string" || !isValidOpenAICodexProxyUrl(proxyUrl))) return void 0;
			if (contextWindowOverrides !== void 0 && contextWindowOverrides !== null && !isValidOpenAICodexContextWindowOverrides(contextWindowOverrides)) return void 0;
			if (typeof enableSearch !== "boolean" || typeof enableImageTool !== "boolean") return void 0;
			if (enableReserveFallback !== void 0 && typeof enableReserveFallback !== "boolean") return void 0;
			if (enableNewSessionFastMode !== void 0 && typeof enableNewSessionFastMode !== "boolean") return void 0;
			if (enableNewSubagentFastMode !== void 0 && typeof enableNewSubagentFastMode !== "boolean") return void 0;
			if (enableNativeCompaction !== void 0 && typeof enableNativeCompaction !== "boolean") return void 0;
			if (enableMediaTools !== void 0 && typeof enableMediaTools !== "boolean") return void 0;
			if (enableDaybreakBlue !== void 0 && typeof enableDaybreakBlue !== "boolean") return void 0;
			if (enableImageGeneration !== void 0 && typeof enableImageGeneration !== "boolean") return void 0;
			if (imageModelHint !== void 0 && !isValidOpenAICodexImageModelHint(imageModelHint)) return void 0;
			if (autoReviewDisclosureAcknowledged !== void 0 && typeof autoReviewDisclosureAcknowledged !== "boolean") return void 0;
			if (enableAutoReview !== void 0 && typeof enableAutoReview !== "boolean") return void 0;
			if (typeof searchModel !== "string" || searchModel.trim().length === 0) return void 0;
			if (searchMode !== "cached" && searchMode !== "indexed" && searchMode !== "live") return void 0;
			if (searchContextSize !== "low" && searchContextSize !== "medium" && searchContextSize !== "high") return void 0;
			if (typeof searchMaxOutputTokens !== "number" || !Number.isInteger(searchMaxOutputTokens) || searchMaxOutputTokens < 1) return void 0;
			const overrides = resolveOpenAICodexContextWindowOverrides(contextWindowOverrides);
			return {
				newSessionSpeedMode: parseOpenAICodexSpeedDefault(newSessionSpeedMode) ?? void 0,
				newSubagentSpeedMode: parseOpenAICodexSpeedDefault(newSubagentSpeedMode) ?? void 0,
				reasoningEffort: parseOpenAICodexReasoningEffort(reasoningEffort) ?? void 0,
				models: models === void 0 ? void 0 : [...new Set(models)],
				enableProxy: enableProxy ?? false,
				proxyUrl: proxyUrl === void 0 ? DEFAULT_OPENAI_CODEX_PROXY_URL : normalizeOpenAICodexProxyUrl(proxyUrl),
				contextWindowOverrides: overrides === void 0 ? void 0 : Object.freeze(overrides),
				enableSearch,
				enableReserveFallback: false,
				enableNewSessionFastMode: enableNewSessionFastMode ?? false,
				enableNewSubagentFastMode: enableNewSubagentFastMode ?? false,
				enableNativeCompaction: enableNativeCompaction ?? false,
				enableMediaTools: enableMediaTools ?? false,
				enableDaybreakBlue: enableDaybreakBlue ?? false,
				enableImageTool,
				enableImageGeneration: enableImageGeneration ?? false,
				imageModelHint: imageModelHint ?? "",
				autoReviewDisclosureAcknowledged: autoReviewDisclosureAcknowledged ?? false,
				enableAutoReview: enableAutoReview ?? false,
				searchModel,
				searchMode,
				searchContextSize,
				searchMaxOutputTokens
			};
		}
		// src/client/request-json.ts
		/** Bounded same-origin browser reads, including response-body consumption. */
		/** Allow the server's 30-second authorization-URL deadline to report first. */
		const BROWSER_REQUEST_TIMEOUT_MS = 45e3;
		/** A timed-out mutation may already have committed on the server. */
		var BrowserRequestTimeoutError = class extends Error {
			constructor() {
				super("Request timed out; server outcome is unconfirmed");
			}
		};
		/** Preserve account JSON decoding and uncertain mutation timeout semantics. */
		function requestJson(path, init) {
			return requestBody(path, init, (response) => response.json().catch(() => void 0));
		}
		/** One headers + body deadline; cancellation settles even transports that ignore abort. */
		async function requestBody(path, init, read) {
			const controller = new AbortController();
			const parent = init.signal;
			const abort = () => {
				controller.abort(parent?.reason);
			};
			if (parent?.aborted) abort();
			else parent?.addEventListener("abort", abort, { once: true });
			const timer = setTimeout(() => {
				controller.abort(new BrowserRequestTimeoutError());
			}, BROWSER_REQUEST_TIMEOUT_MS);
			let rejectAbort;
			try {
				if (controller.signal.aborted) throw controller.signal.reason;
				const cancelled = new Promise((_resolve, reject) => {
					rejectAbort = () => {
						reject(controller.signal.reason);
					};
					controller.signal.addEventListener("abort", rejectAbort, { once: true });
				});
				const reading = (async () => {
					const response = await fetch(path, {
						...init,
						signal: controller.signal
					});
					if (controller.signal.aborted) throw controller.signal.reason;
					const value = await read(response);
					if (controller.signal.aborted) throw controller.signal.reason;
					return {
						response,
						value
					};
				})();
				return await Promise.race([reading, cancelled]);
			} catch (error) {
				controller.abort(error);
				throw error;
			} finally {
				clearTimeout(timer);
				parent?.removeEventListener("abort", abort);
				if (rejectAbort !== void 0) controller.signal.removeEventListener("abort", rejectAbort);
			}
		}
		// src/client/browser-launch.ts
		/** Select Desktop browser-launch/UI behavior only; this does not grant origin trust. */
		function isOfficialDesktopShell(location = window.location) {
			return location.protocol === "dsh-app:" && location.hostname === "app";
		}
		// src/auth-paths.ts
		/** Node-free route constants shared by the Host and browser plugin halves. */
		/** Plugin-owned status endpoint consumed by its browser half. */
		const OPENAI_CODEX_AUTH_STATUS_PATH = "/plugins/dsh-openai-codex/auth/status";
		/** Plugin-owned browser-login endpoint consumed by its browser half. */
		const OPENAI_CODEX_AUTH_LOGIN_PATH = "/plugins/dsh-openai-codex/auth/login";
		/** Submit the complete OAuth redirect URL to the pending browser login. */
		const OPENAI_CODEX_AUTH_CALLBACK_PATH = "/plugins/dsh-openai-codex/auth/callback";
		/** Plugin-owned logout endpoint consumed by its browser half. */
		const OPENAI_CODEX_AUTH_LOGOUT_PATH = "/plugins/dsh-openai-codex/auth/logout";
		/** Cancel only the pending authorization; never delete a stored credential. */
		const OPENAI_CODEX_AUTH_CANCEL_PATH = "/plugins/dsh-openai-codex/auth/cancel";
		/** List, activate, and remove stored OpenAI Codex accounts. */
		const OPENAI_CODEX_AUTH_ACCOUNTS_PATH = "/plugins/dsh-openai-codex/auth/accounts";
		// src/client/account-store.ts
		var AccountRequestError = class extends Error {};
		function isRecord$1(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		function parseUsage(value) {
			if (!isRecord$1(value) || !Array.isArray(value["rateLimits"])) throw new AccountRequestError("Invalid account response");
			const rateLimits = value["rateLimits"].map((candidate) => {
				if (!isRecord$1(candidate) || typeof candidate["id"] !== "string" || candidate["id"].length === 0 || candidate["id"].length > 128 || candidate["name"] !== void 0 && (typeof candidate["name"] !== "string" || candidate["name"].length > 128) || !Array.isArray(candidate["windows"])) throw new AccountRequestError("Invalid account response");
				const windows = candidate["windows"].map((window) => {
					if (!isRecord$1(window) || typeof window["remainingPercent"] !== "number" || !Number.isFinite(window["remainingPercent"]) || window["remainingPercent"] < 0 || window["remainingPercent"] > 100 || typeof window["windowSeconds"] !== "number" || !Number.isSafeInteger(window["windowSeconds"]) || window["windowSeconds"] <= 0 || window["resetAt"] !== void 0 && (typeof window["resetAt"] !== "number" || !Number.isSafeInteger(window["resetAt"]) || window["resetAt"] <= 0)) throw new AccountRequestError("Invalid account response");
					return {
						remainingPercent: window["remainingPercent"],
						windowSeconds: window["windowSeconds"],
						...typeof window["resetAt"] === "number" ? { resetAt: window["resetAt"] } : {}
					};
				});
				return {
					id: candidate["id"],
					...typeof candidate["name"] === "string" ? { name: candidate["name"] } : {},
					windows
				};
			});
			const credits = value["credits"];
			if (credits !== void 0 && (!isRecord$1(credits) || typeof credits["unlimited"] !== "boolean" || credits["balance"] !== void 0 && typeof credits["balance"] !== "string")) throw new AccountRequestError("Invalid account response");
			const individual = value["individualLimit"];
			if (individual !== void 0 && (!isRecord$1(individual) || typeof individual["limit"] !== "string" || typeof individual["used"] !== "string" || typeof individual["remaining"] !== "string" || typeof individual["remainingPercent"] !== "number" || !Number.isFinite(individual["remainingPercent"]) || individual["remainingPercent"] < 0 || individual["remainingPercent"] > 100)) throw new AccountRequestError("Invalid account response");
			return {
				rateLimits,
				...isRecord$1(credits) ? { credits: {
					unlimited: credits["unlimited"],
					...typeof credits["balance"] === "string" ? { balance: credits["balance"] } : {}
				} } : {},
				...isRecord$1(individual) ? { individualLimit: {
					limit: individual["limit"],
					used: individual["used"],
					remaining: individual["remaining"],
					remainingPercent: individual["remainingPercent"]
				} } : {}
			};
		}
		function parseStatus(value) {
			if (!isRecord$1(value) || typeof value["status"] !== "string") throw new AccountRequestError("Invalid account response");
			if (value["status"] === "signed-out" || value["status"] === "signing-in") return { status: value["status"] };
			if (value["status"] === "signed-in") {
				if (value["quotaError"] !== void 0 && typeof value["quotaError"] !== "string") throw new AccountRequestError("Invalid account response");
				return {
					status: "signed-in",
					usage: parseUsage(value["usage"]),
					...typeof value["quotaError"] === "string" ? { quotaError: value["quotaError"] } : {}
				};
			}
			if (value["status"] === "reauth-required" || value["status"] === "error") {
				if (typeof value["message"] !== "string") throw new AccountRequestError("Invalid account response");
				return {
					status: value["status"],
					message: value["message"]
				};
			}
			throw new AccountRequestError("Invalid account response");
		}
		function parseAccounts(value) {
			if (!isRecord$1(value) || !Array.isArray(value["accounts"])) throw new AccountRequestError("Invalid account response");
			if (value["accounts"].length > 16) throw new AccountRequestError("Invalid account response");
			const accounts = value["accounts"].map((candidate) => {
				if (!isRecord$1(candidate) || typeof candidate["accountKey"] !== "string" || !/^acct_[A-Za-z0-9_-]{43}$/u.test(candidate["accountKey"]) || typeof candidate["active"] !== "boolean" || typeof candidate["displayName"] !== "string" || candidate["displayName"].length === 0 || candidate["displayName"].length > 128 || candidate["maskedEmail"] !== void 0 && typeof candidate["maskedEmail"] !== "string" || typeof candidate["maskedEmail"] === "string" && candidate["maskedEmail"].length > 320 || candidate["profileSource"] !== "oauth" && candidate["profileSource"] !== "generated") throw new AccountRequestError("Invalid account response");
				return {
					accountKey: candidate["accountKey"],
					active: candidate["active"],
					displayName: candidate["displayName"],
					...typeof candidate["maskedEmail"] === "string" ? { maskedEmail: candidate["maskedEmail"] } : {},
					profileSource: candidate["profileSource"]
				};
			});
			if (new Set(accounts.map((account) => account.accountKey)).size !== accounts.length || accounts.filter((account) => account.active).length !== (accounts.length === 0 ? 0 : 1)) throw new AccountRequestError("Invalid account response");
			return accounts;
		}
		function parseChallenge(value) {
			if (!isRecord$1(value) || typeof value["url"] !== "string") throw new AccountRequestError("Invalid account response");
			let url;
			try {
				url = new URL(value["url"]);
			} catch {
				throw new AccountRequestError("Invalid account response");
			}
			if (url.protocol !== "https:" || url.username !== "" || url.password !== "") throw new AccountRequestError("Invalid account response");
			return { url: url.href };
		}
		async function request(path, method = "GET", signal, body) {
			const { response, value } = await requestJson(path, {
				method,
				headers: {
					accept: "application/json",
					...body === void 0 ? {} : { "content-type": "application/json" }
				},
				credentials: "same-origin",
				...signal === void 0 ? {} : { signal },
				...body === void 0 ? {} : { body: JSON.stringify(body) }
			});
			if (!response.ok) throw new AccountRequestError(typeof value === "object" && value !== null && "error" in value && typeof value.error === "string" ? value.error : `HTTP ${response.status}`);
			return value;
		}
		/** One account state per browser-plugin instance; subscribers share requests and timers. */
		var OpenAICodexAccountStore = class {
			snapshot = {
				status: { status: "loading" },
				busy: false,
				accounts: [],
				operation: { kind: "idle" }
			};
			listeners = /* @__PURE__ */ new Set();
			controller;
			timer;
			disposed = false;
			lifetime = new AbortController();
			popup = null;
			getSnapshot = () => this.snapshot;
			subscribe = (listener) => {
				if (this.disposed) return () => {};
				this.listeners.add(listener);
				if (this.listeners.size === 1) this.refresh();
				return () => {
					this.listeners.delete(listener);
					if (this.listeners.size === 0) this.stopPolling();
				};
			};
			publish(snapshot) {
				if (this.disposed) return;
				this.snapshot = {
					authorizationRevision: this.snapshot.authorizationRevision ?? 0,
					...snapshot
				};
				for (const listener of this.listeners) listener();
			}
			failure(error) {
				return error instanceof AccountRequestError && error.message === "remote-web-origin-not-trusted" ? { status: "remote-web-origin-not-trusted" } : {
					status: "error",
					message: error instanceof Error ? error.message : "Account request failed"
				};
			}
			errorMessage(error) {
				return error instanceof Error ? error.message : "Account request failed";
			}
			stopPolling() {
				clearTimeout(this.timer);
				this.timer = void 0;
				this.controller?.abort();
				this.controller = void 0;
			}
			schedule() {
				clearTimeout(this.timer);
				const interval = this.snapshot.operation.kind === "waiting-authorization" || this.snapshot.status.status === "signing-in" ? 1e3 : this.snapshot.operationError !== void 0 ? 5e3 : this.snapshot.status.status === "signed-in" ? 6e4 : this.snapshot.status.status === "error" ? 5e3 : void 0;
				if (!this.disposed && this.listeners.size > 0 && interval !== void 0) this.timer = setTimeout(() => {
					this.refresh();
				}, interval);
			}
			async readServerState(signal) {
				const response = await this.request(OPENAI_CODEX_AUTH_STATUS_PATH, "GET", signal);
				return {
					status: parseStatus(response),
					accounts: parseAccounts(response)
				};
			}
			request(path, method = "GET", signal, body) {
				return request(path, method, signal === void 0 ? this.lifetime.signal : AbortSignal.any([signal, this.lifetime.signal]), body);
			}
			stableStatus(status, accounts) {
				if (status.status !== "signing-in" || accounts.length === 0) return status;
				if (accounts.find((account) => account.active)?.accountKey !== this.snapshot.accounts.find((account) => account.active)?.accountKey) return status;
				return this.snapshot.status.status === "signed-in" || this.snapshot.status.status === "reauth-required" ? this.snapshot.status : status;
			}
			/** Refresh only while observed, without overlapping status reads or OAuth mutations. */
			async refresh() {
				if (this.disposed || this.snapshot.busy || this.controller !== void 0 || this.listeners.size === 0) return;
				const controller = new AbortController();
				this.controller = controller;
				try {
					const server = await this.readServerState(controller.signal);
					if (!controller.signal.aborted) this.publish({
						status: this.stableStatus(server.status, server.accounts),
						accounts: server.accounts,
						busy: false,
						operation: server.status.status === "signing-in" ? { kind: "waiting-authorization" } : { kind: "idle" },
						...server.status.status === "signing-in" && this.snapshot.loginUrl !== void 0 ? { loginUrl: this.snapshot.loginUrl } : {},
						...server.status.status === "signing-in" && this.snapshot.callbackFeedback !== void 0 ? { callbackFeedback: this.snapshot.callbackFeedback } : {}
					});
				} catch (error) {
					if (!controller.signal.aborted) this.publish({
						status: this.failure(error),
						busy: false,
						accounts: this.snapshot.accounts,
						operation: { kind: "idle" }
					});
				} finally {
					if (this.controller === controller) {
						this.controller = void 0;
						this.schedule();
					}
				}
			}
			/** Start or reopen the server-owned authorization from a user click, retaining popup permission. */
			async signIn() {
				if (this.disposed || this.snapshot.busy) return;
				this.stopPolling();
				const desktop = isOfficialDesktopShell();
				const popup = desktop ? null : window.open("about:blank", "_blank");
				this.popup = popup;
				if (popup !== null) popup.opener = null;
				const retained = this.snapshot.status.status === "signed-in" || this.snapshot.status.status === "reauth-required" ? this.snapshot.status : { status: "signing-in" };
				this.publish({
					status: retained,
					busy: true,
					accounts: this.snapshot.accounts,
					operation: { kind: "starting-authorization" },
					authorizationRevision: (this.snapshot.authorizationRevision ?? 0) + 1
				});
				try {
					const challenge = parseChallenge(await this.request(OPENAI_CODEX_AUTH_LOGIN_PATH, "POST"));
					if (this.disposed) {
						popup?.close();
						return;
					}
					if (desktop) try {
						window.open(challenge.url, "_blank", "noopener,noreferrer");
					} catch {}
					else if (popup !== null) popup.location.replace(challenge.url);
					this.publish({
						status: retained,
						busy: false,
						accounts: this.snapshot.accounts,
						operation: { kind: "waiting-authorization" },
						loginUrl: challenge.url
					});
				} catch (error) {
					popup?.close();
					this.publish(this.snapshot.accounts.length === 0 ? {
						status: this.failure(error),
						busy: false,
						accounts: [],
						operation: { kind: "idle" }
					} : {
						status: retained,
						busy: false,
						accounts: this.snapshot.accounts,
						operation: { kind: "idle" },
						operationError: this.errorMessage(error)
					});
					if (error instanceof BrowserRequestTimeoutError || error instanceof AccountRequestError && error.message === "OpenAI Codex sign-in cancelled") await this.refresh();
				} finally {
					if (this.popup === popup) this.popup = null;
					this.schedule();
				}
			}
			/** Forward a user-pasted callback once. Only fixed feedback codes enter shared state. */
			async submitCallback(callbackUrl) {
				if (this.disposed || this.snapshot.busy || this.snapshot.operation.kind !== "waiting-authorization") return;
				this.stopPolling();
				const { callbackFeedback: _feedback, operationError: _error, ...retained } = this.snapshot;
				this.publish({
					...retained,
					busy: true,
					authorizationRevision: (this.snapshot.authorizationRevision ?? 0) + 1
				});
				let feedback = "callbackFailed";
				try {
					const pending = requestJson(OPENAI_CODEX_AUTH_CALLBACK_PATH, {
						method: "POST",
						credentials: "same-origin",
						signal: this.lifetime.signal,
						headers: {
							accept: "application/json",
							"content-type": "application/json"
						},
						body: JSON.stringify({ callbackUrl })
					});
					callbackUrl = "";
					const { response, value } = await pending;
					feedback = response.ok && isRecord$1(value) && value["ok"] === true ? "callbackAccepted" : response.status === 400 ? "callbackInvalid" : response.status === 409 ? "callbackNoPending" : "callbackFailed";
				} catch (error) {
					feedback = error instanceof BrowserRequestTimeoutError ? "callbackUnconfirmed" : "callbackFailed";
				} finally {
					callbackUrl = "";
					this.publish({
						...this.snapshot,
						busy: false,
						callbackFeedback: feedback
					});
					this.schedule();
				}
			}
			/** Cancel only the pending authorization, preserving an already signed-in account. */
			async cancel() {
				if (this.disposed || this.snapshot.busy) return;
				this.stopPolling();
				this.publish({
					...this.snapshot,
					busy: true,
					operation: { kind: "cancelling-authorization" },
					authorizationRevision: (this.snapshot.authorizationRevision ?? 0) + 1
				});
				try {
					await this.request(OPENAI_CODEX_AUTH_CANCEL_PATH, "POST");
					const { status, accounts } = await this.readServerState();
					this.publish({
						status,
						busy: false,
						accounts,
						operation: { kind: "idle" }
					});
				} catch (error) {
					this.publish(this.snapshot.accounts.length === 0 ? {
						status: this.failure(error),
						busy: false,
						accounts: [],
						operation: { kind: "idle" }
					} : {
						status: this.snapshot.status,
						busy: false,
						accounts: this.snapshot.accounts,
						operation: { kind: "idle" },
						operationError: this.errorMessage(error)
					});
					if (error instanceof BrowserRequestTimeoutError) await this.refresh();
				} finally {
					this.schedule();
				}
			}
			/** Sign out once for all mounted account views and invalidate older status reads. */
			async signOut() {
				if (this.disposed || this.snapshot.busy) return;
				this.stopPolling();
				this.publish({
					...this.snapshot,
					busy: true,
					operation: { kind: "signing-out" }
				});
				try {
					await this.request(OPENAI_CODEX_AUTH_LOGOUT_PATH, "POST");
					this.publish({
						status: { status: "signed-out" },
						busy: false,
						accounts: [],
						operation: { kind: "idle" }
					});
				} catch (error) {
					this.publish({
						status: this.snapshot.status,
						busy: false,
						accounts: this.snapshot.accounts,
						operation: { kind: "idle" },
						operationError: this.errorMessage(error)
					});
					if (error instanceof BrowserRequestTimeoutError) await this.refresh();
				} finally {
					this.schedule();
				}
			}
			/** Select one stored account and refresh account-specific status and quota. */
			async activate(accountKey) {
				if (this.disposed || this.snapshot.busy || this.snapshot.accounts.some((account) => account.accountKey === accountKey && account.active)) return;
				await this.mutateAccount("activating", accountKey, "POST", { accountKey });
			}
			/** Remove one stored account, naming the replacement when the active account is removed. */
			async remove(accountKey, replacementAccountKey) {
				if (this.disposed || this.snapshot.busy) return;
				await this.mutateAccount("removing", accountKey, "DELETE", {
					accountKey,
					...replacementAccountKey === void 0 ? {} : { replacementAccountKey }
				});
			}
			async mutateAccount(kind, accountKey, method, body) {
				this.stopPolling();
				this.publish({
					...this.snapshot,
					busy: true,
					operation: {
						kind,
						accountKey
					}
				});
				try {
					await this.request(OPENAI_CODEX_AUTH_ACCOUNTS_PATH, method, void 0, body);
					const { status, accounts } = await this.readServerState();
					this.publish({
						status,
						accounts,
						busy: false,
						operation: { kind: "idle" }
					});
				} catch (error) {
					this.publish({
						status: this.snapshot.status,
						accounts: this.snapshot.accounts,
						busy: false,
						operation: { kind: "idle" },
						operationError: this.errorMessage(error)
					});
					if (error instanceof BrowserRequestTimeoutError) await this.refresh();
				} finally {
					this.schedule();
				}
			}
			/** Stop local observation on plugin unload; do not log out the server account. */
			dispose() {
				this.disposed = true;
				this.lifetime.abort();
				this.stopPolling();
				this.popup?.close();
				this.popup = null;
				this.listeners.clear();
				this.snapshot = {
					status: { status: "loading" },
					busy: false,
					accounts: [],
					operation: { kind: "idle" }
				};
			}
		};
		// src/model-contract.ts
		/** Node-free model catalog contract shared by the Host route and browser card. */
		/** Same-origin endpoint exposing the complete Codex model catalog. */
		const OPENAI_CODEX_MODEL_CATALOG_PATH = "/plugins/dsh-codex-connect/models";
		/** Versioned official-client override policy, not a measured endpoint capacity. */
		const OPENAI_CODEX_CONTEXT_LIMIT_SOURCE = "https://github.com/openai/codex/blob/39598ed17885970828acd42a6370131ed0190a98/codex-rs/models-manager/models.json";
		/** Sol61 provenance refresh; the immutable catalog's default/override limits are unchanged. */
		const OPENAI_CODEX_SOL61_CONTEXT_LIMIT_SOURCE = "https://github.com/openai/codex/blob/d63a9b8344cfe58bc78bbe319b560378fc8756ef/codex-rs/models-manager/models.json";
		/** Terra61 default and override policy from the official Codex client, not API limits. */
		const OPENAI_CODEX_TERRA61_CONTEXT_LIMIT_SOURCE = "https://github.com/openai/codex/blob/e8e6a922c0008bc08bacc69dd2ce9b6c3c12944c/codex-rs/models-manager/models.json";
		/** GPT-6.2 defaults and override policy from the official Codex client, not API limits. */
		const OPENAI_CODEX_GPT62_CONTEXT_LIMIT_SOURCE = "https://github.com/openai/codex/blob/6c0cee502d215e5df2dd9a303cf2e252229c9e12/codex-rs/models-manager/models.json";
		/** GPT-6.3-Astra client context policy, not an endpoint capacity guarantee. */
		const OPENAI_CODEX_ASTRA63_CONTEXT_LIMIT_SOURCE = "https://github.com/openai/codex/blob/1e1d715641cf0f54eb2b7cc6402b5e4d6fc9027f/codex-rs/models-manager/models.json";
		/** Preserve historical provenance for existing models. */
		function openAICodexContextLimitSource(id) {
			if (id === "gpt-6.3-astra") return OPENAI_CODEX_ASTRA63_CONTEXT_LIMIT_SOURCE;
			if (id === "gpt-6.2-astra" || id === "gpt-6.2-sol") return OPENAI_CODEX_GPT62_CONTEXT_LIMIT_SOURCE;
			if (id === "gpt-6.1-terra") return OPENAI_CODEX_TERRA61_CONTEXT_LIMIT_SOURCE;
			return id === "gpt-6.1-sol" ? OPENAI_CODEX_SOL61_CONTEXT_LIMIT_SOURCE : OPENAI_CODEX_CONTEXT_LIMIT_SOURCE;
		}
		Object.freeze({
			"gpt-6.3-astra": 872e3,
			"gpt-6.2-astra": 872e3,
			"gpt-6.2-sol": 872e3,
			"gpt-6.1-sol": 872e3,
			"gpt-6.1-terra": 872e3,
			"gpt-6-astra": 872e3,
			"gpt-6-sol": 872e3,
			"gpt-6-luna": 872e3,
			"gpt-5.6-sol": 872e3,
			"gpt-5.6-terra": 872e3,
			"gpt-5.6-luna": 872e3,
			"gpt-5.4": 1e6,
			"gpt-5.5": 272e3,
			"gpt-5.4-mini": 272e3
		});
		/** Whether a proposed local token budget fits the model's configuration range. */
		function isValidOpenAICodexContextBudget(value, maximum) {
			return Number.isSafeInteger(value) && value > 0 && value <= maximum;
		}
		/** Validate the model catalog before it enters React state. */
		function decodeOpenAICodexModelCatalog(value) {
			if (!Array.isArray(value)) return void 0;
			const catalog = [];
			const ids = /* @__PURE__ */ new Set();
			for (const entry of value) {
				if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return void 0;
				const record = entry;
				const id = record["id"];
				const name = record["name"];
				const contextWindow = record["contextWindow"];
				const maxContextWindow = record["maxContextWindow"];
				const contextLimitSource = record["contextLimitSource"];
				if (typeof id !== "string" || id.length === 0 || typeof name !== "string" || name.length === 0 || ids.has(id)) return void 0;
				if (typeof contextWindow !== "number" || typeof maxContextWindow !== "number" || !isValidOpenAICodexContextBudget(maxContextWindow, Number.MAX_SAFE_INTEGER) || !isValidOpenAICodexContextBudget(contextWindow, maxContextWindow) || contextLimitSource !== "codex-catalog" && contextLimitSource !== "catalog-default") return void 0;
				const reasoning = decodeReasoning(record["reasoning"]);
				if (record["reasoning"] !== void 0 && reasoning === void 0) return void 0;
				ids.add(id);
				catalog.push({
					id,
					name,
					contextWindow,
					maxContextWindow,
					contextLimitSource,
					...reasoning === void 0 ? {} : { reasoning }
				});
			}
			return catalog;
		}
		function decodeReasoning(value) {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
			const record = value;
			const choices = record["efforts"];
			if (!Array.isArray(choices) || choices.length === 0 || choices.length > 64) return void 0;
			const efforts = [];
			const ids = /* @__PURE__ */ new Set();
			for (const choice of choices) {
				if (typeof choice !== "object" || choice === null || Array.isArray(choice)) return void 0;
				const item = choice;
				if (typeof item["id"] !== "string" || item["id"].length === 0 || item["id"].length > 128 || ids.has(item["id"]) || typeof item["name"] !== "string" || item["name"].length === 0 || item["name"].length > 256) return void 0;
				ids.add(item["id"]);
				efforts.push({
					id: item["id"],
					name: item["name"]
				});
			}
			const defaultEffort = record["defaultEffort"];
			if (defaultEffort !== void 0 && (typeof defaultEffort !== "string" || !ids.has(defaultEffort))) return void 0;
			return {
				efforts,
				...defaultEffort === void 0 ? {} : { defaultEffort }
			};
		}
		// src/proxy-paths.ts
		/** Node-free route constants shared by the Host and browser plugin halves. */
		/** Detect bounded local/environment proxy candidates without changing settings. */
		const OPENAI_CODEX_PROXY_DETECT_PATH = "/plugins/dsh-openai-codex/proxy/detect";
		/** Test one manually entered proxy origin without changing settings. */
		const OPENAI_CODEX_PROXY_TEST_PATH = "/plugins/dsh-openai-codex/proxy/test";
		// src/client/OpenAICodexConfiguration.tsx
		/** Staged optional-capability editor inside the OpenAI Codex plugin card. */
		const sectionStyle$2 = {
			display: "flex",
			flexDirection: "column",
			gap: 14,
			paddingTop: 18,
			borderTop: "1px solid var(--dsw-alias-border-l2)"
		};
		const headingStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const bodyStyle$2 = {
			margin: 0,
			fontSize: 13,
			lineHeight: "20px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const fieldsetStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 13,
			margin: 0,
			padding: 0,
			border: 0
		};
		const modelListStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10
		};
		const modelRowStyle = {
			display: "flex",
			alignItems: "center",
			gap: 9,
			minHeight: 30,
			fontSize: 13,
			color: "var(--dsw-alias-label-primary)",
			cursor: "pointer"
		};
		const modelIdStyle = {
			fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
			fontSize: 12,
			color: "var(--dsw-alias-label-secondary)"
		};
		const toggleRowStyle = {
			display: "flex",
			alignItems: "flex-start",
			gap: 10,
			cursor: "pointer"
		};
		const toggleCopyStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 2
		};
		const labelStyle = {
			fontSize: 13,
			lineHeight: "20px",
			fontWeight: 500,
			color: "var(--dsw-alias-label-primary)"
		};
		const formGridStyle = {
			display: "grid",
			gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
			gap: 12
		};
		const formFieldStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 6
		};
		const controlStyle = {
			boxSizing: "border-box",
			width: "100%",
			minHeight: 36,
			padding: "7px 10px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 13
		};
		const actionsStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 10
		};
		const buttonsStyle = {
			display: "flex",
			gap: 8
		};
		const buttonStyle$5 = {
			boxSizing: "border-box",
			minHeight: 34,
			padding: "6px 14px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 18,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 13,
			cursor: "pointer"
		};
		const primaryButtonStyle$2 = {
			...buttonStyle$5,
			borderColor: "var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		const proxyButtonStyle = {
			...buttonStyle$5,
			minHeight: 44
		};
		const primaryProxyButtonStyle = {
			...primaryButtonStyle$2,
			minHeight: 44
		};
		const errorStyle$2 = {
			...bodyStyle$2,
			color: "var(--dsw-alias-state-error-primary)"
		};
		const successStyle = {
			...bodyStyle$2,
			color: "var(--dsw-alias-state-success-primary, #16825d)"
		};
		const badgeStyle = {
			display: "inline-flex",
			alignItems: "center",
			minHeight: 18,
			padding: "0 6px",
			borderRadius: 999,
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))",
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 11,
			lineHeight: "18px",
			fontWeight: 500
		};
		const connectionCardStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 14,
			padding: "14px 16px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))"
		};
		const candidateStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 12,
			minHeight: 64,
			padding: "10px 12px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10
		};
		const statePillStyle = {
			...bodyStyle$2,
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			minHeight: 32,
			padding: "4px 10px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 999,
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))",
			whiteSpace: "nowrap"
		};
		const proxyTabsStyle = {
			display: "inline-flex",
			alignSelf: "flex-start",
			padding: 3,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))"
		};
		const proxyTabStyle = {
			boxSizing: "border-box",
			minHeight: 44,
			padding: "8px 14px",
			border: 0,
			borderRadius: 7,
			background: "transparent",
			color: "var(--dsw-alias-label-secondary)",
			font: "inherit",
			fontSize: 13,
			cursor: "pointer"
		};
		const activeProxyTabStyle = {
			...proxyTabStyle,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			boxShadow: "0 1px 3px rgb(0 0 0 / 8%)"
		};
		const pendingStyle = {
			...bodyStyle$2,
			padding: "9px 12px",
			borderRadius: 8,
			background: "var(--dsw-alias-state-warning-bg, #fff7df)",
			color: "var(--dsw-alias-state-warning-primary, #8a5a00)"
		};
		const moduleTabsStyle$1 = {
			display: "grid",
			gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
			gap: 8
		};
		const moduleTabStyle$1 = {
			...buttonStyle$5,
			minWidth: 0,
			minHeight: 44,
			borderRadius: 10,
			overflowWrap: "anywhere"
		};
		const activeModuleTabStyle$1 = {
			...moduleTabStyle$1,
			border: "1px solid var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))",
			color: "var(--dsw-alias-label-primary)"
		};
		const CONFIGURATION_MODULES = [
			"models",
			"network",
			"capabilities"
		];
		const UNAVAILABLE_SNAPSHOT = {
			status: "unavailable",
			value: void 0,
			base: void 0,
			user: void 0,
			revision: void 0,
			writable: false,
			mode: "memory"
		};
		const CONFIG_FIELDS = [
			"models",
			"newSessionSpeedMode",
			"newSubagentSpeedMode",
			"reasoningEffort",
			"contextWindowOverrides",
			"enableProxy",
			"enableNewSessionFastMode",
			"enableNewSubagentFastMode",
			"enableNativeCompaction",
			"enableDaybreakBlue",
			"proxyUrl",
			"enableMediaTools",
			"enableImageTool",
			"enableImageGeneration",
			"imageModelHint",
			"autoReviewDisclosureAcknowledged",
			"enableAutoReview",
			"searchModel",
			"searchMode",
			"searchContextSize",
			"searchMaxOutputTokens",
			"enableSearch"
		];
		/** Require one profile-scoped acknowledgement before staging Auto-review. */
		function AutoReviewConsentDialog({ t, onCancel, onConfirm }) {
			const dialog = (0, react.useRef)(null);
			const titleId = (0, react.useId)();
			(0, react.useEffect)(() => {
				const element = dialog.current;
				element?.showModal();
				return () => {
					element?.close();
				};
			}, []);
			const close = () => {
				dialog.current?.close();
				onCancel();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dialog", {
				ref: dialog,
				"aria-labelledby": titleId,
				onCancel: (event) => {
					event.preventDefault();
					close();
				},
				style: {
					boxSizing: "border-box",
					width: "min(560px, calc(100vw - 32px))",
					padding: 20,
					border: "1px solid var(--dsw-alias-border-l2)",
					borderRadius: 12,
					background: "var(--dsw-alias-bg-layer-1, white)",
					color: "var(--dsw-alias-label-primary)",
					margin: "auto"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 12
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							id: titleId,
							style: {
								margin: 0,
								fontSize: 18
							},
							children: t("autoReviewConfirmTitle")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle$2,
							children: t("autoReviewDisclosure")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle$2,
							children: t("autoReviewFailureDisclosure")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
							href: "https://learn.chatgpt.com/docs/sandboxing/auto-review",
							target: "_blank",
							rel: "noopener noreferrer",
							style: {
								...bodyStyle$2,
								textDecoration: "underline",
								textUnderlineOffset: 3
							},
							children: t("autoReviewOfficialDocs")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								...buttonsStyle,
								justifyContent: "flex-end"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle$5,
								onClick: close,
								children: t("autoReviewCancel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: primaryButtonStyle$2,
								onClick: () => {
									dialog.current?.close();
									onConfirm();
								},
								children: t("autoReviewConfirm")
							})]
						})
					]
				})
			});
		}
		function sameField(field, left, right) {
			if (field === "contextWindowOverrides") {
				const leftMap = left;
				const rightMap = right;
				return Object.keys(leftMap ?? {}).length === Object.keys(rightMap ?? {}).length && Object.entries(leftMap ?? {}).every(([id, value]) => rightMap?.[id] === value);
			}
			if (field !== "models") return left === right;
			if (left === void 0 || right === void 0) return left === right;
			return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((model, index) => model === right[index]);
		}
		/** Untouched Host-accepted budgets need no new catalog authority; edits do. */
		function validContextEdits(overrides, accepted, catalog) {
			return isValidOpenAICodexContextWindowOverrides(overrides ?? {}) && (sameField("contextWindowOverrides", overrides, accepted) || catalog !== void 0) && Object.entries(overrides ?? {}).every(([id, budget]) => {
				if (accepted?.[id] === budget) return true;
				const model = catalog?.find((entry) => entry.id === id);
				return model !== void 0 && isValidOpenAICodexContextBudget(budget, model.maxContextWindow);
			});
		}
		/** Edit the Host-owned llm-openai-codex settings section with Save/Discard staging. */
		function OpenAICodexConfiguration({ scope, t, activeModule, panelIdPrefix }) {
			const subscribe = (0, react.useCallback)((listener) => scope?.subscribe(listener) ?? (() => void 0), [scope]);
			const getSnapshot = (0, react.useCallback)(() => scope?.getSnapshot() ?? UNAVAILABLE_SNAPSHOT, [scope]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
			const [draft, setDraft] = (0, react.useState)(snapshot.value);
			const baseline = (0, react.useRef)(snapshot.value);
			const [dirty, setDirty] = (0, react.useState)(false);
			const [busy, setBusy] = (0, react.useState)(false);
			const [feedback, setFeedback] = (0, react.useState)("idle");
			const [modelCatalog, setModelCatalog] = (0, react.useState)();
			const [modelCatalogError, setModelCatalogError] = (0, react.useState)(false);
			const [expandedModels, setExpandedModels] = (0, react.useState)({});
			const [proxyDetection, setProxyDetection] = (0, react.useState)({ status: "idle" });
			const [proxyMode, setProxyMode] = (0, react.useState)("auto");
			const [manualProxyUrl, setManualProxyUrl] = (0, react.useState)(snapshot.value?.proxyUrl ?? "");
			const [manualProxyEdited, setManualProxyEdited] = (0, react.useState)(false);
			const [manualProbe, setManualProbe] = (0, react.useState)();
			const [manualProbeBusy, setManualProbeBusy] = (0, react.useState)(false);
			const [currentProxyCheck, setCurrentProxyCheck] = (0, react.useState)({ status: "idle" });
			const [autoReviewConfirmOpen, setAutoReviewConfirmOpen] = (0, react.useState)(false);
			const [localModule, setLocalModule] = (0, react.useState)("models");
			const localPanelIdPrefix = (0, react.useId)();
			const [catalogAttempt, setCatalogAttempt] = (0, react.useState)(0);
			const proxyDetectionController = (0, react.useRef)(void 0);
			const manualProbeController = (0, react.useRef)(void 0);
			const currentProxyCheckController = (0, react.useRef)(void 0);
			const proxyDetectionRequest = (0, react.useRef)(0);
			const manualProbeRequest = (0, react.useRef)(0);
			const currentProxyCheckRequest = (0, react.useRef)(0);
			const replaceManualProxyInput = (0, react.useCallback)((value) => {
				manualProbeController.current?.abort();
				manualProbeRequest.current += 1;
				setManualProbeBusy(false);
				setManualProbe(void 0);
				setManualProxyUrl(value);
			}, []);
			(0, react.useEffect)(() => {
				if (scope === void 0) return;
				const controller = new AbortController();
				setModelCatalog(void 0);
				setModelCatalogError(false);
				requestJson(OPENAI_CODEX_MODEL_CATALOG_PATH, {
					method: "GET",
					credentials: "same-origin",
					headers: { accept: "application/json" },
					signal: controller.signal
				}).then(({ response, value }) => {
					if (controller.signal.aborted) return;
					if (!response.ok) throw new Error(`model catalog request failed: ${String(response.status)}`);
					const catalog = decodeOpenAICodexModelCatalog(value);
					if (catalog === void 0) throw new Error("model catalog response was invalid");
					setModelCatalog(catalog);
					setModelCatalogError(false);
				}).catch(() => {
					if (!controller.signal.aborted) setModelCatalogError(true);
				});
				return () => {
					controller.abort();
				};
			}, [scope, catalogAttempt]);
			(0, react.useEffect)(() => {
				if (!dirty && !busy) {
					baseline.current = snapshot.value;
					setDraft(snapshot.value);
				}
			}, [
				busy,
				dirty,
				snapshot.revision,
				snapshot.value
			]);
			(0, react.useEffect)(() => {
				const accepted = snapshot.value?.proxyUrl ?? "";
				if (manualProxyEdited && manualProxyUrl === accepted) setManualProxyEdited(false);
				if (!manualProxyEdited && manualProxyUrl !== accepted) replaceManualProxyInput(accepted);
			}, [
				manualProxyEdited,
				manualProxyUrl,
				snapshot.value?.proxyUrl,
				replaceManualProxyInput
			]);
			(0, react.useEffect)(() => {
				if (feedback !== "saved") return;
				const timer = window.setTimeout(() => {
					setFeedback("idle");
				}, 2500);
				return () => {
					window.clearTimeout(timer);
				};
			}, [feedback]);
			(0, react.useEffect)(() => {
				setProxyMode("auto");
				setManualProxyEdited(false);
				replaceManualProxyInput(scope?.getSnapshot().value?.proxyUrl ?? "");
				setProxyDetection({ status: "idle" });
				setCurrentProxyCheck({ status: "idle" });
				return () => {
					proxyDetectionController.current?.abort();
					manualProbeController.current?.abort();
					currentProxyCheckController.current?.abort();
					proxyDetectionRequest.current += 1;
					manualProbeRequest.current += 1;
					currentProxyCheckRequest.current += 1;
				};
			}, [scope, replaceManualProxyInput]);
			const clearCurrentProxyCheck = () => {
				currentProxyCheckController.current?.abort();
				currentProxyCheckRequest.current += 1;
				setCurrentProxyCheck({ status: "idle" });
			};
			const update = (field, value) => {
				setDraft((current) => current === void 0 ? current : {
					...current,
					[field]: value
				});
				setDirty(true);
				setFeedback("idle");
			};
			const discard = () => {
				setDraft(scope?.getSnapshot().value);
				setDirty(false);
				setFeedback("idle");
				proxyDetectionController.current?.abort();
				proxyDetectionRequest.current += 1;
				setProxyDetection({ status: "idle" });
				setProxyMode("auto");
				setManualProxyEdited(false);
				replaceManualProxyInput(scope?.getSnapshot().value?.proxyUrl ?? "");
				clearCurrentProxyCheck();
				setAutoReviewConfirmOpen(false);
			};
			const confirmAutoReview = () => {
				setDraft((current) => current === void 0 ? current : {
					...current,
					autoReviewDisclosureAcknowledged: true,
					enableAutoReview: true
				});
				setDirty(true);
				setFeedback("idle");
				setAutoReviewConfirmOpen(false);
			};
			const detectProxy = async () => {
				proxyDetectionController.current?.abort();
				const controller = new AbortController();
				proxyDetectionController.current = controller;
				const request = ++proxyDetectionRequest.current;
				setProxyDetection({ status: "detecting" });
				try {
					const { response, value: payload } = await requestJson(OPENAI_CODEX_PROXY_DETECT_PATH, {
						method: "POST",
						credentials: "same-origin",
						headers: { accept: "application/json" },
						signal: controller.signal
					});
					if (!response.ok) throw new Error(`proxy detection failed: ${String(response.status)}`);
					const value = payload;
					if (!Array.isArray(value.candidates) || !Array.isArray(value.results)) throw new Error("proxy detection response was invalid");
					if (request !== proxyDetectionRequest.current) return;
					setProxyDetection(value.candidates.length > 0 ? {
						status: "candidate",
						candidates: value.candidates
					} : {
						status: "failed",
						results: value.results
					});
				} catch {
					if (request === proxyDetectionRequest.current) setProxyDetection({
						status: "failed",
						results: []
					});
				}
			};
			const useProxy = (proxyUrl) => {
				if (draft === void 0) return;
				const normalized = normalizeOpenAICodexProxyUrl(proxyUrl);
				if (normalized === void 0) return;
				const detected = proxyDetection.status === "candidate" ? proxyDetection.candidates.find((candidate) => candidate.reachable && candidate.proxyUrl === normalized) : void 0;
				const tested = manualProbe?.reachable === true && manualProbe.proxyUrl === normalized ? manualProbe : detected;
				if (tested === void 0) return;
				setDraft({
					...draft,
					proxyUrl: normalized,
					enableProxy: true
				});
				replaceManualProxyInput(normalized);
				setManualProxyEdited(true);
				setDirty(true);
				setFeedback("idle");
				setManualProbe(tested);
				clearCurrentProxyCheck();
			};
			const testManualProxy = async () => {
				const normalized = normalizeOpenAICodexProxyUrl(manualProxyUrl);
				if (normalized === void 0) return;
				manualProbeController.current?.abort();
				const controller = new AbortController();
				manualProbeController.current = controller;
				const request = ++manualProbeRequest.current;
				setManualProbeBusy(true);
				try {
					const { response, value: payload } = await requestJson(`${OPENAI_CODEX_PROXY_TEST_PATH}?proxyUrl=${encodeURIComponent(normalized)}`, {
						method: "POST",
						credentials: "same-origin",
						headers: { accept: "application/json" },
						signal: controller.signal
					});
					if (!response.ok) throw new Error(`proxy test failed: ${String(response.status)}`);
					const result = payload;
					if (request === manualProbeRequest.current && normalizeOpenAICodexProxyUrl(manualProxyUrl) === normalized) setManualProbe(result);
				} catch {
					if (request === manualProbeRequest.current && normalizeOpenAICodexProxyUrl(manualProxyUrl) === normalized) setManualProbe({
						proxyUrl: normalized,
						reachable: false,
						classification: "connect-failure"
					});
				} finally {
					if (request === manualProbeRequest.current) setManualProbeBusy(false);
				}
			};
			const checkCurrentProxy = async () => {
				const saved = scope?.getSnapshot().value;
				const normalized = saved?.enableProxy === true ? normalizeOpenAICodexProxyUrl(saved.proxyUrl) : void 0;
				if (normalized === void 0) return;
				currentProxyCheckController.current?.abort();
				const controller = new AbortController();
				currentProxyCheckController.current = controller;
				const request = ++currentProxyCheckRequest.current;
				setCurrentProxyCheck({ status: "checking" });
				try {
					const { response, value: payload } = await requestJson(`${OPENAI_CODEX_PROXY_TEST_PATH}?proxyUrl=${encodeURIComponent(normalized)}`, {
						method: "POST",
						credentials: "same-origin",
						headers: { accept: "application/json" },
						signal: controller.signal
					});
					if (!response.ok) throw new Error(`proxy test failed: ${String(response.status)}`);
					const result = payload;
					const current = scope?.getSnapshot().value;
					if (request !== currentProxyCheckRequest.current || current?.enableProxy !== true || normalizeOpenAICodexProxyUrl(current.proxyUrl) !== normalized) return;
					setCurrentProxyCheck(result.reachable ? {
						status: "success",
						result
					} : {
						status: "failed",
						result
					});
				} catch {
					const current = scope?.getSnapshot().value;
					if (request === currentProxyCheckRequest.current && current?.enableProxy === true && normalizeOpenAICodexProxyUrl(current.proxyUrl) === normalized) setCurrentProxyCheck({ status: "failed" });
				}
			};
			const validModel = draft !== void 0 && draft.searchModel.trim().length > 0;
			const validTokens = draft !== void 0 && Number.isInteger(draft.searchMaxOutputTokens) && draft.searchMaxOutputTokens > 0;
			const validProxy = draft !== void 0 && isValidOpenAICodexProxyUrl(draft.proxyUrl);
			const validImageModelHint = draft !== void 0 && isValidOpenAICodexImageModelHint(draft.imageModelHint);
			const normalizedManualProxy = normalizeOpenAICodexProxyUrl(manualProxyUrl);
			const manualProxyEntered = manualProxyUrl.trim().length > 0;
			const testedManualProxy = normalizedManualProxy !== void 0 && manualProbe?.reachable === true && manualProbe.proxyUrl === normalizedManualProxy;
			const testedProxy = draft !== void 0 && manualProbe?.reachable === true && manualProbe.proxyUrl === normalizeOpenAICodexProxyUrl(draft.proxyUrl);
			const acceptedProxyUnchanged = draft?.enableProxy === true && snapshot.value?.enableProxy === true && normalizeOpenAICodexProxyUrl(draft.proxyUrl) === normalizeOpenAICodexProxyUrl(snapshot.value.proxyUrl);
			const validProxySelection = draft?.enableProxy !== true || acceptedProxyUnchanged || testedProxy;
			const validContexts = draft !== void 0 && validContextEdits(draft.contextWindowOverrides, baseline.current?.contextWindowOverrides, modelCatalog);
			const valid = validModel && validTokens && validProxy && validImageModelHint && validContexts && validProxySelection;
			const save = async () => {
				if (scope === void 0 || draft === void 0 || !snapshot.writable || !valid) return;
				const desired = {
					...draft,
					searchModel: draft.searchModel.trim()
				};
				setBusy(true);
				setFeedback("idle");
				try {
					const current = scope.getSnapshot();
					const original = baseline.current;
					if (!current.writable || current.status !== "ready" || "mode" in current && current.mode === "memory" || current.value === void 0 || original === void 0 || current.revision === void 0) throw new Error("Host settings are unavailable");
					const changed = CONFIG_FIELDS.filter((field) => !sameField(field, original[field], desired[field]));
					const ops = changed.map((field) => {
						if (!sameField(field, original[field], current.value[field]) && !sameField(field, desired[field], current.value[field])) throw new Error(`Concurrent change to ${field}`);
						const value = field === "contextWindowOverrides" ? {
							...Object.fromEntries((modelCatalog ?? []).map((model) => [model.id, null])),
							...desired.contextWindowOverrides
						} : field === "reasoningEffort" || field === "newSessionSpeedMode" || field === "newSubagentSpeedMode" ? desired[field] ?? null : desired[field];
						return value === void 0 ? {
							op: "unset",
							path: [field]
						} : {
							op: "set",
							path: [field],
							value
						};
					});
					if (ops.length > 0 && !await scope.mutate(ops, current.revision)) throw new Error("Host refused the configuration change");
					const accepted = scope.getSnapshot().value;
					if (accepted === void 0 || changed.some((field) => !sameField(field, accepted[field], desired[field]))) throw new Error("Host refused the configuration change");
					setDraft(accepted);
					setDirty(false);
					setFeedback("saved");
					clearCurrentProxyCheck();
				} catch {
					setFeedback("error");
				} finally {
					setBusy(false);
				}
			};
			const loading = snapshot.status === "loading";
			const editable = snapshot.status === "ready" && snapshot.writable && !busy;
			const searchDisabled = !editable || draft?.enableSearch !== true;
			const savedProxyUrl = snapshot.value?.enableProxy === true ? normalizeOpenAICodexProxyUrl(snapshot.value.proxyUrl) : void 0;
			const draftProxyUrl = draft?.enableProxy === true ? normalizeOpenAICodexProxyUrl(draft.proxyUrl) : void 0;
			const proxyDraftChanged = snapshot.value !== void 0 && draft !== void 0 && (snapshot.value.enableProxy !== draft.enableProxy || normalizeOpenAICodexProxyUrl(snapshot.value.proxyUrl) !== normalizeOpenAICodexProxyUrl(draft.proxyUrl));
			const manualProxyIsCurrent = normalizedManualProxy !== void 0 && savedProxyUrl === normalizedManualProxy;
			const manualProxyIsSelected = !manualProxyIsCurrent && normalizedManualProxy !== void 0 && draftProxyUrl === normalizedManualProxy;
			const visibleModule = activeModule ?? localModule;
			const panelPrefix = panelIdPrefix ?? localPanelIdPrefix;
			(0, react.useEffect)(() => {
				currentProxyCheckController.current?.abort();
				currentProxyCheckRequest.current += 1;
				setCurrentProxyCheck({ status: "idle" });
			}, [scope, savedProxyUrl]);
			const selectLocalModule = (module) => {
				setLocalModule(module);
				document.getElementById(`${panelPrefix}-${module}-tab`)?.focus();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: {
					...sectionStyle$2,
					display: visibleModule === "account" && !dirty ? "none" : sectionStyle$2.display
				},
				"aria-label": t("configurationHeading"),
				children: [
					loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$2,
						role: "status",
						children: t("settingsLoading")
					}) : null,
					snapshot.status === "unavailable" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("settingsUnavailable")
					}) : null,
					snapshot.status === "ready" && !snapshot.writable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("settingsReadOnly")
					}) : null,
					draft === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [activeModule === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: moduleTabsStyle$1,
						role: "tablist",
						"aria-label": t("settingsModules"),
						children: CONFIGURATION_MODULES.map((module, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							id: `${panelPrefix}-${module}-tab`,
							type: "button",
							role: "tab",
							"aria-label": t(`${module}Module`),
							"aria-selected": localModule === module,
							"aria-controls": `${panelPrefix}-${module}`,
							tabIndex: localModule === module ? 0 : -1,
							style: localModule === module ? activeModuleTabStyle$1 : moduleTabStyle$1,
							onClick: () => {
								setLocalModule(module);
							},
							onKeyDown: (event) => {
								if (![
									"ArrowLeft",
									"ArrowRight",
									"Home",
									"End"
								].includes(event.key)) return;
								event.preventDefault();
								const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? CONFIGURATION_MODULES.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + CONFIGURATION_MODULES.length) % CONFIGURATION_MODULES.length;
								selectLocalModule(CONFIGURATION_MODULES[nextIndex]);
							},
							children: t(`${module}Module`)
						}, module))
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
						style: fieldsetStyle,
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								id: `${panelPrefix}-models`,
								role: "tabpanel",
								"aria-labelledby": `${panelPrefix}-models-tab`,
								hidden: visibleModule !== "models",
								style: {
									...fieldsetStyle,
									display: visibleModule === "models" ? fieldsetStyle.display : "none"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
										style: headingStyle,
										children: t("modelCatalog")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: {
											...bodyStyle$2,
											marginTop: 4
										},
										children: t("modelCatalogIntro")
									})] }),
									modelCatalog === void 0 && !modelCatalogError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: bodyStyle$2,
										role: "status",
										children: t("modelCatalogLoading")
									}) : null,
									modelCatalogError ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: errorStyle$2,
										role: "alert",
										children: t("modelCatalogFailed")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: buttonStyle$5,
										onClick: () => {
											setCatalogAttempt((attempt) => attempt + 1);
										},
										children: t("retry")
									})] }) : null,
									modelCatalog === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: modelListStyle,
										role: "group",
										"aria-label": t("modelCatalog"),
										children: modelCatalog.map((model) => {
											const selected = draft.models === void 0 || draft.models.includes(model.id);
											const budget = draft.contextWindowOverrides?.[model.id];
											const invalidBudget = budget !== void 0 && !isValidOpenAICodexContextBudget(budget, model.maxContextWindow);
											const effectiveBudget = budget ?? model.contextWindow;
											const changeBudget = (value) => {
												update("contextWindowOverrides", {
													...draft.contextWindowOverrides,
													[model.id]: value
												});
											};
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												role: "group",
												"aria-label": model.name,
												style: {
													minWidth: 0,
													padding: "10px 0",
													borderBottom: "1px solid var(--dsw-alias-border-l2)"
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														display: "flex",
														alignItems: "center",
														justifyContent: "space-between",
														flexWrap: "wrap",
														gap: 8
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
														style: {
															...modelRowStyle,
															minWidth: 0,
															overflowWrap: "anywhere"
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
															type: "checkbox",
															checked: selected,
															onChange: (event) => {
																const visible = new Set(draft.models ?? modelCatalog.map((entry) => entry.id));
																if (event.currentTarget.checked) visible.add(model.id);
																else visible.delete(model.id);
																update("models", modelCatalog.filter((entry) => visible.has(entry.id)).map((entry) => entry.id));
															}
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: model.name }), model.name === model.id ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
															style: modelIdStyle,
															children: [
																" (",
																model.id,
																")"
															]
														})] })]
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															...buttonsStyle,
															alignItems: "center",
															flexWrap: "wrap"
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
															style: bodyStyle$2,
															children: [
																t("modelContext"),
																": ",
																invalidBudget ? t("contextCustom") : `${effectiveBudget.toLocaleString()} tokens${budget === void 0 ? ` · ${t("contextDefault")}` : ""}`
															]
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															style: buttonStyle$5,
															"aria-expanded": expandedModels[model.id] === true,
															onClick: () => {
																setExpandedModels((current) => ({
																	...current,
																	[model.id]: !current[model.id]
																}));
															},
															children: expandedModels[model.id] === true ? t("contextHide") : t("contextAdjust")
														})]
													})]
												}), expandedModels[model.id] === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													role: "group",
													"aria-label": t("contextTokens"),
													style: {
														display: "flex",
														flexDirection: "column",
														gap: 8,
														marginTop: 12
													},
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															style: {
																display: "flex",
																alignItems: "center",
																justifyContent: "space-between",
																gap: 12
															},
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																style: labelStyle,
																children: t("contextTokens")
															}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																type: "number",
																min: 1,
																step: 1,
																max: model.maxContextWindow,
																style: {
																	...controlStyle,
																	width: 112,
																	flexShrink: 0,
																	textAlign: "right",
																	fontVariantNumeric: "tabular-nums"
																},
																value: Number.isNaN(effectiveBudget) ? "" : effectiveBudget,
																"aria-invalid": invalidBudget,
																onChange: (event) => {
																	changeBudget(event.currentTarget.valueAsNumber);
																}
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															style: {
																...bodyStyle$2,
																display: "flex",
																alignItems: "center",
																justifyContent: "space-between",
																flexWrap: "wrap",
																gap: 8
															},
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																style: {
																	display: "inline-flex",
																	alignItems: "center",
																	gap: 6
																},
																children: [
																	model.contextLimitSource === "codex-catalog" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
																		href: openAICodexContextLimitSource(model.id),
																		target: "_blank",
																		rel: "noopener noreferrer",
																		title: t("contextLimitSource"),
																		style: {
																			color: "inherit",
																			textDecorationStyle: "dotted",
																			textUnderlineOffset: 3
																		},
																		children: t("contextMaximum")
																	}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		title: t("contextLimitFallback"),
																		children: t("contextMaximum")
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		style: {
																			padding: "1px 6px",
																			borderRadius: 4,
																			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))",
																			fontVariantNumeric: "tabular-nums"
																		},
																		children: model.maxContextWindow
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "tokens" })
																]
															}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																type: "button",
																title: `${t("contextDefault")}: ${model.contextWindow.toLocaleString()} tokens`,
																style: {
																	...bodyStyle$2,
																	padding: "2px 0",
																	border: 0,
																	background: "transparent",
																	font: "inherit",
																	fontSize: 12,
																	cursor: "pointer",
																	textDecoration: "underline",
																	textUnderlineOffset: 3
																},
																onClick: () => {
																	const overrides = { ...draft.contextWindowOverrides };
																	delete overrides[model.id];
																	update("contextWindowOverrides", overrides);
																},
																children: t("contextReset")
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
															type: "range",
															min: 1,
															max: model.maxContextWindow,
															step: 1,
															"aria-label": t("contextSlider"),
															"aria-valuetext": invalidBudget ? t("contextInvalid") : `${effectiveBudget.toLocaleString()} tokens`,
															style: {
																width: "100%",
																height: 20,
																margin: 0,
																accentColor: "var(--dsw-alias-label-secondary)"
															},
															value: invalidBudget ? model.contextWindow : effectiveBudget,
															onChange: (event) => {
																changeBudget(event.currentTarget.valueAsNumber);
															}
														}),
														budget !== void 0 && budget > model.contextWindow && !invalidBudget ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
															style: bodyStyle$2,
															role: "status",
															children: t("contextAboveDefault")
														}) : null,
														invalidBudget ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
															style: errorStyle$2,
															role: "alert",
															children: [
																t("contextInvalid"),
																" (1–",
																model.maxContextWindow.toLocaleString(),
																")"
															]
														}) : null
													]
												}) : null]
											}, model.id);
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: bodyStyle$2,
										children: t("contextWarning")
									}),
									!validContexts ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: errorStyle$2,
										role: "alert",
										children: t("contextInvalid")
									}) : null
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								id: `${panelPrefix}-network`,
								role: "tabpanel",
								"aria-labelledby": `${panelPrefix}-network-tab`,
								hidden: visibleModule !== "network",
								style: {
									...fieldsetStyle,
									display: visibleModule === "network" ? fieldsetStyle.display : "none"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: { paddingTop: 4 },
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
											style: headingStyle,
											children: t("networkHeading")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											style: {
												...bodyStyle$2,
												marginTop: 4
											},
											children: t("networkIntro")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: fieldsetStyle,
										role: "group",
										"aria-label": t("currentConnection"),
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
											style: headingStyle,
											children: t("currentConnection")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: connectionCardStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: { minWidth: 0 },
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: labelStyle,
														children: savedProxyUrl === void 0 ? t("directConnection") : t("proxyEnabled")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: {
															...modelIdStyle,
															marginTop: 3,
															overflowWrap: "anywhere"
														},
														children: savedProxyUrl ?? t("directConnectionDescription")
													}),
													currentProxyCheck.status === "checking" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: {
															...bodyStyle$2,
															marginTop: 5
														},
														role: "status",
														children: t("checkingCurrentConnection")
													}) : null,
													currentProxyCheck.status === "success" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: {
															...successStyle,
															marginTop: 5
														},
														role: "status",
														children: t("currentConnectionHealthy")
													}) : null,
													currentProxyCheck.status === "failed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: {
															...errorStyle$2,
															marginTop: 5
														},
														role: "status",
														children: t("currentConnectionFailed")
													}) : null
												]
											}), savedProxyUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													...buttonsStyle,
													flexWrap: "wrap"
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													style: proxyButtonStyle,
													disabled: currentProxyCheck.status === "checking",
													onClick: () => {
														checkCurrentProxy();
													},
													children: currentProxyCheck.status === "checking" ? t("checkingCurrentConnectionButton") : t("checkCurrentConnection")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													style: {
														...proxyButtonStyle,
														borderColor: "transparent",
														background: "transparent",
														color: "var(--dsw-alias-state-error-primary)"
													},
													onClick: () => {
														clearCurrentProxyCheck();
														update("enableProxy", false);
													},
													children: t("disableProxy")
												})]
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: fieldsetStyle,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
												style: headingStyle,
												children: t("changeConnection")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: proxyTabsStyle,
												role: "tablist",
												"aria-label": t("proxyConfigurationMethod"),
												children: ["auto", "manual"].map((mode) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													role: "tab",
													"aria-selected": proxyMode === mode,
													"aria-controls": `openai-codex-proxy-${mode}`,
													tabIndex: proxyMode === mode ? 0 : -1,
													style: proxyMode === mode ? activeProxyTabStyle : proxyTabStyle,
													onClick: () => {
														setProxyMode(mode);
													},
													onKeyDown: (event) => {
														if (![
															"ArrowLeft",
															"ArrowRight",
															"Home",
															"End"
														].includes(event.key)) return;
														event.preventDefault();
														const next = event.key === "ArrowRight" || event.key === "End" ? "manual" : "auto";
														setProxyMode(next);
														document.getElementById(`openai-codex-proxy-${next}-tab`)?.focus();
													},
													id: `openai-codex-proxy-${mode}-tab`,
													children: mode === "auto" ? t("automaticDetection") : t("manualEntry")
												}, mode))
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												id: "openai-codex-proxy-auto",
												role: "tabpanel",
												"aria-labelledby": "openai-codex-proxy-auto-tab",
												hidden: proxyMode !== "auto",
												style: {
													...fieldsetStyle,
													display: proxyMode === "auto" ? fieldsetStyle.display : "none"
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: actionsStyle,
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
															style: bodyStyle$2,
															children: t("automaticDetectionHelp")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															style: proxyButtonStyle,
															onClick: () => {
																detectProxy();
															},
															disabled: proxyDetection.status === "detecting",
															children: proxyDetection.status === "detecting" ? t("detectingProxy") : t("scanLocalProxy")
														})]
													}),
													proxyDetection.status === "candidate" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: fieldsetStyle,
														role: "status",
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
															style: bodyStyle$2,
															children: t("proxyCandidatesFound")
														}), proxyDetection.candidates.map((candidate) => {
															const normalized = normalizeOpenAICodexProxyUrl(candidate.proxyUrl);
															const current = normalized !== void 0 && savedProxyUrl === normalized;
															const selected = !current && normalized !== void 0 && draftProxyUrl === normalized;
															return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
																style: candidateStyle,
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
																	style: {
																		display: "flex",
																		flexDirection: "column",
																		gap: 3,
																		minWidth: 0
																	},
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
																		style: {
																			...modelIdStyle,
																			overflowWrap: "anywhere"
																		},
																		children: candidate.proxyUrl
																	}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		style: successStyle,
																		children: t("proxyCandidateHealthy")
																	})]
																}), current || selected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	style: statePillStyle,
																	children: current ? t("currentProxy") : t("selectedProxy")
																}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	style: primaryProxyButtonStyle,
																	onClick: () => {
																		useProxy(candidate.proxyUrl);
																	},
																	children: t("useThisProxy")
																})]
															}, candidate.proxyUrl);
														})]
													}) : null,
													proxyDetection.status === "failed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														style: candidateStyle,
														role: "alert",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
															style: errorStyle$2,
															children: t("proxyDetectionFailedTitle")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
															style: {
																...bodyStyle$2,
																marginTop: 3
															},
															children: t("proxyDetectionFailed")
														})] })
													}) : null
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												id: "openai-codex-proxy-manual",
												role: "tabpanel",
												"aria-labelledby": "openai-codex-proxy-manual-tab",
												hidden: proxyMode !== "manual",
												style: {
													...fieldsetStyle,
													display: proxyMode === "manual" ? fieldsetStyle.display : "none"
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: bodyStyle$2,
														children: t("manualProxyHelp")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
														style: formFieldStyle,
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															style: labelStyle,
															children: t("proxyAddress")
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
															style: {
																...controlStyle,
																minHeight: 44
															},
															value: manualProxyUrl,
															"aria-invalid": manualProxyEntered && normalizedManualProxy === void 0,
															onChange: (event) => {
																setManualProxyEdited(true);
																replaceManualProxyInput(event.currentTarget.value);
																setFeedback("idle");
															}
														})]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															...buttonsStyle,
															flexWrap: "wrap"
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															style: proxyButtonStyle,
															disabled: normalizedManualProxy === void 0 || manualProbeBusy,
															onClick: () => {
																testManualProxy();
															},
															children: manualProbeBusy ? t("testingProxy") : t("testProxy")
														}), manualProxyIsCurrent || manualProxyIsSelected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															style: statePillStyle,
															children: manualProxyIsCurrent ? t("currentProxy") : t("selectedProxy")
														}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															style: primaryProxyButtonStyle,
															disabled: !testedManualProxy,
															onClick: () => {
																useProxy(manualProxyUrl);
															},
															children: t("useThisProxy")
														})]
													}),
													manualProbe === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: manualProbe.reachable ? successStyle : errorStyle$2,
														role: "status",
														children: manualProbe.reachable ? t("proxyTestSucceeded", { status: manualProbe.status ?? manualProbe.classification }) : t("proxyTestFailed", { reason: manualProbe.classification })
													}),
													manualProxyEntered && normalizedManualProxy === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: errorStyle$2,
														role: "alert",
														children: t("invalidProxyUrl")
													}) : null,
													normalizedManualProxy !== void 0 && !manualProxyIsCurrent && !manualProxyIsSelected && !testedManualProxy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: bodyStyle$2,
														children: t("proxyTestRequired")
													}) : null
												]
											})
										]
									}),
									proxyDraftChanged ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: pendingStyle,
										role: "status",
										children: draft.enableProxy ? t("pendingProxy", { proxyUrl: draft.proxyUrl }) : t("pendingDirect")
									}) : null
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								id: `${panelPrefix}-capabilities`,
								role: "tabpanel",
								"aria-labelledby": `${panelPrefix}-capabilities-tab`,
								hidden: visibleModule !== "capabilities",
								style: {
									...fieldsetStyle,
									display: visibleModule === "capabilities" ? fieldsetStyle.display : "none"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: { paddingTop: 4 },
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
											style: headingStyle,
											children: t("capabilitiesHeading")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											style: {
												...bodyStyle$2,
												marginTop: 4
											},
											children: t("capabilitiesIntro")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.enableSearch,
											onChange: (event) => {
												update("enableSearch", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableSearch")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableSearchHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: formGridStyle,
										"aria-disabled": searchDisabled,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												style: formFieldStyle,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: labelStyle,
													children: t("searchModel")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
													style: controlStyle,
													value: draft.searchModel,
													disabled: searchDisabled,
													"aria-invalid": !validModel,
													onChange: (event) => {
														update("searchModel", event.currentTarget.value);
													}
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												style: formFieldStyle,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: labelStyle,
													children: t("searchMode")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
													style: controlStyle,
													value: draft.searchMode,
													disabled: searchDisabled,
													onChange: (event) => {
														update("searchMode", event.currentTarget.value);
													},
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "cached",
															children: t("modeCached")
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "indexed",
															children: t("modeIndexed")
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "live",
															children: t("modeLive")
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												style: formFieldStyle,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: labelStyle,
													children: t("searchContextSize")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
													style: controlStyle,
													value: draft.searchContextSize,
													disabled: searchDisabled,
													onChange: (event) => {
														update("searchContextSize", event.currentTarget.value);
													},
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "low",
															children: t("contextLow")
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "medium",
															children: t("contextMedium")
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
															value: "high",
															children: t("contextHigh")
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												style: formFieldStyle,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: labelStyle,
													children: t("searchMaxOutputTokens")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
													style: controlStyle,
													type: "number",
													min: 1,
													step: 1,
													value: draft.searchMaxOutputTokens,
													disabled: searchDisabled,
													"aria-invalid": !validTokens,
													onChange: (event) => {
														update("searchMaxOutputTokens", event.currentTarget.valueAsNumber);
													}
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: formFieldStyle,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("reasoningEffort")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												style: controlStyle,
												value: draft.reasoningEffort ?? "",
												onChange: (event) => {
													update("reasoningEffort", parseOpenAICodexReasoningEffort(event.currentTarget.value || void 0) ?? void 0);
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "",
													children: t("reasoningProviderDefault")
												}), OPENAI_CODEX_REASONING_EFFORTS.map((effort) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: effort,
													children: effort
												}, effort))]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("reasoningEffortHelp")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: bodyStyle$2,
										children: t("retiredReserveNotice")
									}),
									["newSessionSpeedMode", "newSubagentSpeedMode"].map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: formFieldStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: labelStyle,
											children: t(field)
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											style: controlStyle,
											value: draft[field] ?? "",
											onChange: (event) => {
												update(field, parseOpenAICodexSpeedDefault(event.currentTarget.value || void 0) ?? void 0);
											},
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "",
													children: t("legacySpeedDefault")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "standard",
													children: t("speedStandard")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "fast",
													children: t("speedFast")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "ultrafast",
													children: "Ultrafast"
												})
											]
										})]
									}, field)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: bodyStyle$2,
										children: t("newSessionSpeedHelp")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										style: bodyStyle$2,
										children: t("ultrafastDisclosure")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											disabled: draft.newSessionSpeedMode !== void 0,
											checked: draft.enableNewSessionFastMode,
											onChange: (event) => {
												update("enableNewSessionFastMode", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableNewSessionFastMode")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableNewSessionFastModeHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											disabled: draft.newSubagentSpeedMode !== void 0,
											checked: draft.enableNewSubagentFastMode,
											onChange: (event) => {
												update("enableNewSubagentFastMode", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableNewSubagentFastMode")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableNewSubagentFastModeHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.enableDaybreakBlue,
											onChange: (event) => {
												update("enableDaybreakBlue", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableDaybreakBlue")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableDaybreakBlueHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										role: "group",
										"aria-labelledby": `${panelPrefix}-native-context-label`,
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 6
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											style: toggleRowStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "checkbox",
												"aria-labelledby": `${panelPrefix}-native-context-label`,
												"aria-describedby": `${panelPrefix}-native-context-help ${panelPrefix}-native-context-consent`,
												checked: draft.enableNativeCompaction,
												onChange: (event) => {
													update("enableNativeCompaction", event.currentTarget.checked);
												}
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												style: {
													...toggleCopyStyle,
													minWidth: 0
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													style: {
														display: "flex",
														alignItems: "center",
														flexWrap: "wrap",
														gap: 6
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														id: `${panelPrefix}-native-context-label`,
														style: labelStyle,
														children: t("enableNativeCompaction")
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: badgeStyle,
														children: t("nativeCompactionBadge")
													})]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													id: `${panelPrefix}-native-context-help`,
													style: bodyStyle$2,
													children: t("enableNativeCompactionHelp")
												})]
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												flexDirection: "column",
												gap: 6,
												marginLeft: 26
											},
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
													id: `${panelPrefix}-native-context-consent`,
													style: bodyStyle$2,
													children: t("nativeCompactionConsent")
												}),
												snapshot.status === "ready" && snapshot.value !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
													style: bodyStyle$2,
													role: "status",
													children: [t(snapshot.value.enableNativeCompaction ? "nativeCompactionSavedOn" : "nativeCompactionSavedOff"), draft.enableNativeCompaction !== snapshot.value.enableNativeCompaction ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: { marginLeft: 8 },
														children: t("nativeCompactionPending")
													}) : null]
												}) : null,
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
													style: bodyStyle$2,
													children: t("nativeCompactionRisk")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
													style: {
														...bodyStyle$2,
														cursor: "pointer",
														textDecoration: "underline",
														textUnderlineOffset: 3
													},
													children: t("nativeCompactionDetails")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														display: "flex",
														flexDirection: "column",
														gap: 6,
														marginTop: 6
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: bodyStyle$2,
														children: t("nativeCompactionHostPolicy")
													}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
														style: bodyStyle$2,
														children: t("nativeCompactionDisableHelp")
													})]
												})] })
											]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.enableImageTool,
											onChange: (event) => {
												update("enableImageTool", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableImageTool")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableImageToolHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.enableImageGeneration,
											onChange: (event) => {
												update("enableImageGeneration", event.currentTarget.checked);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("enableImageGeneration")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableImageGenerationHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: formFieldStyle,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: labelStyle,
												children: t("imageModelHint")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												style: controlStyle,
												value: draft.imageModelHint,
												placeholder: t("imageModelHintDefault"),
												"aria-invalid": !validImageModelHint,
												onChange: (event) => {
													update("imageModelHint", event.currentTarget.value);
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("imageModelHintHelp")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										role: "group",
										"aria-labelledby": `${panelPrefix}-media-heading`,
										style: fieldsetStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
											id: `${panelPrefix}-media-heading`,
											style: headingStyle,
											children: t("mediaHeading")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											style: toggleRowStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "checkbox",
												"aria-labelledby": `${panelPrefix}-media-label`,
												"aria-describedby": `${panelPrefix}-media-help`,
												checked: draft.enableMediaTools,
												onChange: (event) => {
													update("enableMediaTools", event.currentTarget.checked);
												}
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												style: toggleCopyStyle,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													id: `${panelPrefix}-media-label`,
													style: labelStyle,
													children: t("enableMediaTools")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													id: `${panelPrefix}-media-help`,
													style: bodyStyle$2,
													children: t("enableMediaToolsHelp")
												})]
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										style: toggleRowStyle,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.enableAutoReview,
											onChange: (event) => {
												if (!event.currentTarget.checked) {
													update("enableAutoReview", false);
													return;
												}
												if (draft.autoReviewDisclosureAcknowledged) update("enableAutoReview", true);
												else setAutoReviewConfirmOpen(true);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: toggleCopyStyle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												style: {
													display: "flex",
													alignItems: "center",
													flexWrap: "wrap",
													gap: 6
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: labelStyle,
													children: t("enableAutoReview")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													style: badgeStyle,
													children: t("autoReviewOfficialBadge")
												})]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: bodyStyle$2,
												children: t("enableAutoReviewHelp")
											})]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
										style: { marginLeft: 26 },
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
											style: {
												...bodyStyle$2,
												cursor: "pointer",
												textDecoration: "underline",
												textUnderlineOffset: 3
											},
											children: t("autoReviewDetails")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												flexDirection: "column",
												gap: 6,
												marginTop: 6
											},
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
													style: bodyStyle$2,
													children: t("autoReviewDisclosure")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
													style: bodyStyle$2,
													children: t("autoReviewFailureDisclosure")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
													href: "https://learn.chatgpt.com/docs/sandboxing/auto-review",
													target: "_blank",
													rel: "noopener noreferrer",
													style: {
														...bodyStyle$2,
														textDecoration: "underline",
														textUnderlineOffset: 3
													},
													children: t("autoReviewOfficialDocs")
												})
											]
										})]
									})
								]
							})
						]
					})] }),
					autoReviewConfirmOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AutoReviewConsentDialog, {
						t,
						onCancel: () => {
							setAutoReviewConfirmOpen(false);
						},
						onConfirm: confirmAutoReview
					}) : null,
					visibleModule === "capabilities" && !validModel && draft !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("invalidSearchModel")
					}) : null,
					visibleModule === "capabilities" && !validTokens && draft !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("invalidSearchTokens")
					}) : null,
					visibleModule === "network" && !validProxy && draft !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("invalidProxyUrl")
					}) : null,
					visibleModule === "capabilities" && !validImageModelHint && draft !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$2,
						role: "alert",
						children: t("invalidImageModelHint")
					}) : null,
					visibleModule === "capabilities" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$2,
						children: t("routingNote")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							...actionsStyle,
							position: "sticky",
							bottom: 0,
							zIndex: 1,
							padding: "10px 0",
							background: "var(--dsw-alias-bg-layer-1, white)"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							"aria-live": "polite",
							children: [feedback === "saved" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: successStyle,
								children: t("settingsSaved")
							}) : null, feedback === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: errorStyle$2,
								children: t("settingsSaveFailed")
							}) : null]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							style: buttonsStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: {
									...buttonStyle$5,
									minHeight: 44
								},
								disabled: !dirty && !manualProxyEdited || busy,
								onClick: discard,
								children: t("discard")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: {
									...primaryButtonStyle$2,
									minHeight: 44
								},
								disabled: !dirty || !valid || !snapshot.writable || busy,
								onClick: () => {
									save();
								},
								children: busy ? t("saving") : t("save")
							})]
						})]
					})
				]
			});
		}
		// src/update.ts
		const OPENAI_CODEX_RELEASE_PAGE_BASE = "https://github.com/franksong2702/dsh-codex-connect/releases/tag/v";
		const HIGHLIGHT_KINDS = [
			"trusted-origins",
			"runtime-compatibility",
			"quota-fast-mode",
			"dsh-rc7",
			"search-stability",
			"image-generation",
			"oauth-history",
			"model-visibility",
			"proxy-connection",
			"models-account",
			"context-budget",
			"auto-review-probe",
			"auto-review",
			"astra-compatibility",
			"multi-account",
			"search-route",
			"image-model-hint",
			"luna-reserve"
		];
		function isHighlightKind(value) {
			return typeof value === "string" && HIGHLIGHT_KINDS.includes(value);
		}
		function parseVersionParts(raw) {
			const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u.exec(raw);
			if (match === null) return void 0;
			const rawPrerelease = match[4] === void 0 ? [] : match[4].split(".");
			if (rawPrerelease.some((identifier) => /^\d+$/u.test(identifier) && !/^(0|[1-9]\d*)$/u.test(identifier))) return void 0;
			const prerelease = rawPrerelease.map((identifier) => /^(0|[1-9]\d*)$/u.test(identifier) ? Number(identifier) : identifier);
			if (prerelease.some((identifier) => typeof identifier === "number" && !Number.isSafeInteger(identifier))) return void 0;
			const parsed = {
				major: Number(match[1]),
				minor: Number(match[2]),
				patch: Number(match[3]),
				prerelease
			};
			return [
				parsed.major,
				parsed.minor,
				parsed.patch
			].every(Number.isSafeInteger) ? parsed : void 0;
		}
		/** Parse one exact package version, accepting the conventional leading `v`. */
		function parseOpenAICodexVersion(raw) {
			if (typeof raw !== "string") return void 0;
			return parseVersionParts(raw.startsWith("v") ? raw.slice(1) : raw);
		}
		function compareIdentifiers(left, right) {
			if (typeof left === "number" && typeof right === "number") return left < right ? -1 : left > right ? 1 : 0;
			if (typeof left === "number") return -1;
			if (typeof right === "number") return 1;
			return left < right ? -1 : left > right ? 1 : 0;
		}
		/** Compare two package versions using SemVer precedence (build metadata ignored). */
		function compareOpenAICodexVersions(left, right) {
			const a = parseOpenAICodexVersion(left);
			const b = parseOpenAICodexVersion(right);
			if (a === void 0 || b === void 0) throw new TypeError("invalid OpenAI Codex version");
			for (const [aPart, bPart] of [
				[a.major, b.major],
				[a.minor, b.minor],
				[a.patch, b.patch]
			]) if (aPart !== bPart) return aPart < bPart ? -1 : 1;
			if (a.prerelease.length === 0 && b.prerelease.length !== 0) return 1;
			if (a.prerelease.length !== 0 && b.prerelease.length === 0) return -1;
			for (let index = 0; index < Math.max(a.prerelease.length, b.prerelease.length); index += 1) {
				const aPart = a.prerelease[index];
				const bPart = b.prerelease[index];
				if (aPart === void 0) return -1;
				if (bPart === void 0) return 1;
				const comparison = compareIdentifiers(aPart, bPart);
				if (comparison !== 0) return comparison;
			}
			return 0;
		}
		function cleanReleaseText(value, maxLength) {
			if (typeof value !== "string" || value.length === 0) return void 0;
			const clean = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/gu, "").replace(/\r\n?/gu, "\n").trim().slice(0, maxLength);
			return clean.length === 0 ? void 0 : clean;
		}
		function releaseUrl(version) {
			return `${OPENAI_CODEX_RELEASE_PAGE_BASE}${version}`;
		}
		/** Validate a route response before it is rendered by the browser. */
		function parseOpenAICodexUpdateResult(value) {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
			const record = value;
			const currentVersion = record["currentVersion"];
			if (typeof currentVersion !== "string" || parseOpenAICodexVersion(currentVersion) === void 0) return void 0;
			if (record["status"] === "unavailable") {
				const reason = record["reason"];
				return reason === "invalid-current-version" || reason === "registry-unavailable" || reason === "invalid-registry-response" ? {
					status: "unavailable",
					currentVersion,
					reason
				} : void 0;
			}
			const latestVersion = record["latestVersion"];
			if (typeof latestVersion !== "string" || parseOpenAICodexVersion(latestVersion) === void 0) return void 0;
			if (record["status"] === "up-to-date") return {
				status: "up-to-date",
				currentVersion,
				latestVersion
			};
			if (record["status"] !== "update-available" || compareOpenAICodexVersions(latestVersion, currentVersion) <= 0) return void 0;
			const expectedUrl = releaseUrl(latestVersion);
			if (record["releaseUrl"] !== expectedUrl) return void 0;
			const rawVersionsBehind = record["versionsBehind"];
			const versionsBehind = rawVersionsBehind === void 0 ? void 0 : typeof rawVersionsBehind === "number" && Number.isSafeInteger(rawVersionsBehind) && rawVersionsBehind > 0 && rawVersionsBehind <= 256 ? rawVersionsBehind : void 0;
			if (rawVersionsBehind !== void 0 && versionsBehind === void 0) return void 0;
			const rawHighlights = record["highlights"];
			const highlights = rawHighlights === void 0 ? [] : Array.isArray(rawHighlights) ? rawHighlights.flatMap((value) => {
				if (typeof value !== "object" || value === null || Array.isArray(value)) return [];
				const highlight = value;
				const version = highlight["version"];
				const kind = highlight["kind"];
				if (typeof version !== "string" || parseOpenAICodexVersion(version) === void 0) return [];
				if (!isHighlightKind(kind)) return [];
				return [{
					version,
					kind
				}];
			}) : void 0;
			if (highlights === void 0 || Array.isArray(rawHighlights) && highlights.length !== rawHighlights.length) return void 0;
			const releaseName = cleanReleaseText(record["releaseName"], 200);
			const releaseNotes = cleanReleaseText(record["releaseNotes"], 16e3);
			const publishedAt = typeof record["publishedAt"] === "string" && /^\d{4}-\d{2}-\d{2}T/iu.test(record["publishedAt"]) ? record["publishedAt"].slice(0, 64) : void 0;
			return {
				status: "update-available",
				currentVersion,
				latestVersion,
				releaseUrl: expectedUrl,
				highlights,
				...versionsBehind === void 0 ? {} : { versionsBehind },
				...releaseName === void 0 ? {} : { releaseName },
				...releaseNotes === void 0 ? {} : { releaseNotes },
				...publishedAt === void 0 ? {} : { publishedAt }
			};
		}
		// src/update-paths.ts
		/** Same-origin route used by the browser update reminder. */
		const OPENAI_CODEX_UPDATE_PATH = "/openai-codex/update";
		const OPENAI_CODEX_RUNTIME_PATH = "/openai-codex/runtime";
		// src/client/update-store.ts
		/** Browser-owned cache and observable state for the global update reminder. */
		const OPENAI_CODEX_REPOSITORY_URL = "https://github.com/franksong2702/dsh-codex-connect";
		const OPENAI_CODEX_UPDATE_CACHE_KEY = "dsh-codex-connect:update-check";
		const OPENAI_CODEX_UPDATE_DISMISSED_KEY = "dsh-codex-connect:update-dismissed";
		/** Retry transient update-check failures while the page remains open. */
		const OPENAI_CODEX_UPDATE_RECHECK_MS = 3e5;
		function storage() {
			try {
				return typeof localStorage === "undefined" ? void 0 : localStorage;
			} catch {
				return;
			}
		}
		function resultSnapshot(result, dismissedNotice) {
			return {
				status: result.status,
				currentVersion: result.currentVersion,
				...result.status === "up-to-date" || result.status === "update-available" ? { latestVersion: result.latestVersion } : {},
				...result.status === "update-available" && result.versionsBehind !== void 0 ? { versionsBehind: result.versionsBehind } : {},
				...result.status === "update-available" ? { highlights: result.highlights } : {},
				...result.status === "update-available" ? {
					releaseUrl: result.releaseUrl,
					...result.releaseName === void 0 ? {} : { releaseName: result.releaseName },
					...result.releaseNotes === void 0 ? {} : { releaseNotes: result.releaseNotes },
					...result.publishedAt === void 0 ? {} : { publishedAt: result.publishedAt }
				} : {},
				...dismissedNotice === void 0 ? {} : { dismissedNotice }
			};
		}
		/** Observable browser state shared by the global overlay and settings card. */
		var OpenAICodexUpdateStore = class {
			currentVersion;
			snapshot;
			listeners = /* @__PURE__ */ new Set();
			request;
			disposed = false;
			recheckTimer;
			constructor(currentVersion) {
				this.currentVersion = currentVersion;
				this.snapshot = {
					status: "idle",
					currentVersion
				};
			}
			getSnapshot = () => this.snapshot;
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			setSnapshot(next) {
				if (this.disposed) return;
				this.snapshot = next;
				for (const listener of this.listeners) listener();
			}
			dismissedNotice() {
				try {
					const value = storage()?.getItem(OPENAI_CODEX_UPDATE_DISMISSED_KEY);
					return value === null || value === "" ? void 0 : value;
				} catch {
					return;
				}
			}
			readCached() {
				try {
					const raw = storage()?.getItem(OPENAI_CODEX_UPDATE_CACHE_KEY);
					if (raw === null || raw === void 0) return void 0;
					const cached = JSON.parse(raw);
					if (!Number.isSafeInteger(cached.checkedAt) || cached.checkedAt > Date.now() || Date.now() - cached.checkedAt > 864e5) return void 0;
					const result = parseOpenAICodexUpdateResult(cached.result);
					if (result === void 0 || result.status === "unavailable") return void 0;
					return {
						result,
						checkedAt: cached.checkedAt
					};
				} catch {
					return;
				}
			}
			writeCached(result, checkedAt) {
				try {
					if (result.status === "unavailable") storage()?.removeItem(OPENAI_CODEX_UPDATE_CACHE_KEY);
					else storage()?.setItem(OPENAI_CODEX_UPDATE_CACHE_KEY, JSON.stringify({
						checkedAt,
						result
					}));
				} catch {}
			}
			acceptResult(result) {
				if (this.disposed) return;
				const checkedAt = Date.now();
				this.writeCached(result, checkedAt);
				this.setSnapshot({
					...resultSnapshot(result, this.dismissedNotice()),
					checkedAt
				});
				if (result.status === "unavailable") this.recheckTimer = setTimeout(() => {
					this.refresh(true);
				}, OPENAI_CODEX_UPDATE_RECHECK_MS);
			}
			/** Reuse plugin-version results for one day; force bypasses the cache. */
			async refresh(force = false) {
				if (this.disposed || this.request !== void 0) return;
				clearTimeout(this.recheckTimer);
				this.recheckTimer = void 0;
				const controller = new AbortController();
				this.request = controller;
				this.setSnapshot({
					status: "checking",
					currentVersion: this.currentVersion,
					...this.snapshot.dismissedNotice === void 0 ? {} : { dismissedNotice: this.snapshot.dismissedNotice }
				});
				try {
					if (!force) {
						const cached = this.readCached();
						if (cached !== void 0 && cached.result.currentVersion === this.currentVersion) {
							this.setSnapshot({
								...resultSnapshot(cached.result, this.dismissedNotice()),
								checkedAt: cached.checkedAt
							});
							return;
						}
					}
					const { response, value } = await requestJson(OPENAI_CODEX_UPDATE_PATH, {
						method: "GET",
						headers: { accept: "application/json" },
						credentials: "same-origin",
						signal: controller.signal
					});
					const safeResult = (response.ok ? parseOpenAICodexUpdateResult(value) : void 0) ?? {
						status: "unavailable",
						currentVersion: this.currentVersion,
						reason: "registry-unavailable"
					};
					this.acceptResult(safeResult);
				} catch {
					if (!controller.signal.aborted && !this.disposed) {
						const unavailable = {
							status: "unavailable",
							currentVersion: this.currentVersion,
							reason: "registry-unavailable"
						};
						this.acceptResult(unavailable);
					}
				} finally {
					if (this.request === controller) this.request = void 0;
				}
			}
			dismiss(notice) {
				try {
					storage()?.setItem(OPENAI_CODEX_UPDATE_DISMISSED_KEY, notice);
				} catch {}
				this.setSnapshot({
					...this.snapshot,
					dismissedNotice: notice
				});
			}
			dispose() {
				this.disposed = true;
				clearTimeout(this.recheckTimer);
				this.request?.abort();
				this.request = void 0;
				this.listeners.clear();
			}
		};
		// src/client/OpenAICodexUpdateNotice.tsx
		/** Global and settings-page presentation for a Codex Connect update. */
		const panelStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10,
			padding: "13px 15px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 12,
			background: "var(--dsw-alias-bg-module-platform)",
			color: "var(--dsw-alias-label-primary)"
		};
		const overlayStyle = {
			position: "absolute",
			top: 16,
			right: 20,
			zIndex: 30,
			width: "min(420px, calc(100vw - 40px))",
			boxSizing: "border-box",
			boxShadow: "0 8px 28px rgba(0, 0, 0, 0.16)"
		};
		const rowStyle$2 = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 12,
			flexWrap: "wrap"
		};
		const titleStyle$1 = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600
		};
		const bodyStyle$1 = {
			margin: 0,
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 13,
			lineHeight: "20px"
		};
		const versionSummaryStyle = {
			margin: 0,
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 13,
			lineHeight: "20px"
		};
		const sectionStyle$1 = {
			display: "flex",
			flexDirection: "column",
			gap: 8
		};
		const actionStyle = {
			display: "flex",
			alignItems: "center",
			gap: 8,
			flexWrap: "wrap"
		};
		const linkRowStyle = {
			display: "flex",
			alignItems: "center",
			gap: 16,
			flexWrap: "wrap"
		};
		const buttonStyle$4 = {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			minHeight: 32,
			padding: "4px 11px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 12,
			lineHeight: "20px",
			whiteSpace: "nowrap",
			cursor: "pointer"
		};
		const primaryButtonStyle$1 = {
			...buttonStyle$4,
			borderColor: "var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		const textButtonStyle = {
			border: 0,
			padding: 0,
			background: "transparent",
			color: "var(--dsw-alias-brand-primary)",
			font: "inherit",
			fontSize: 12,
			lineHeight: "20px",
			cursor: "pointer",
			textDecoration: "underline",
			textUnderlineOffset: 2
		};
		const notesStyle = {
			maxHeight: 220,
			overflowY: "auto",
			margin: 0,
			padding: "9px 10px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))",
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 12,
			lineHeight: "19px",
			overflowWrap: "anywhere"
		};
		const promptRowStyle = {
			display: "flex",
			alignItems: "center",
			gap: 8,
			padding: "7px 8px 7px 10px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))"
		};
		const promptTextStyle = {
			flex: "1 1 auto",
			minWidth: 0,
			margin: 0,
			padding: 0,
			background: "transparent",
			color: "var(--dsw-alias-label-primary)",
			fontSize: 12,
			lineHeight: "19px",
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere"
		};
		const notesListStyle = {
			margin: "4px 0",
			paddingLeft: 18
		};
		const notesHeadingStyle = {
			margin: "0 0 4px",
			fontSize: 12,
			lineHeight: "19px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const highlightsStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 7,
			margin: 0,
			padding: "9px 10px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04))"
		};
		const statusStyle$1 = {
			margin: 0,
			padding: "7px 9px",
			borderRadius: 7,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04))",
			color: "var(--dsw-alias-label-secondary)",
			fontSize: 12,
			lineHeight: "19px"
		};
		const highlightKeys = {
			"trusted-origins": "updateHighlightTrustedOrigins",
			"runtime-compatibility": "updateHighlightRuntimeCompatibility",
			"quota-fast-mode": "updateHighlightQuotaFastMode",
			"dsh-rc7": "updateHighlightDshRc7",
			"search-stability": "updateHighlightSearchStability",
			"image-generation": "updateHighlightImageGeneration",
			"oauth-history": "updateHighlightOauthHistory",
			"model-visibility": "updateHighlightModelVisibility",
			"proxy-connection": "updateHighlightProxyConnection",
			"models-account": "updateHighlightModelsAccount",
			"context-budget": "updateHighlightContextBudget",
			"auto-review-probe": "updateHighlightAutoReviewProbe",
			"auto-review": "updateHighlightAutoReview",
			"astra-compatibility": "updateHighlightAstraCompatibility",
			"multi-account": "updateHighlightMultiAccount",
			"search-route": "updateHighlightSearchRoute",
			"luna-reserve": "retiredReserveNotice",
			"image-model-hint": "updateHighlightImageModelHint"
		};
		function pluginVersionSummary(current, latest, t) {
			if (latest === void 0) return t("compatibilityPluginCurrentOnly", { current });
			return current === latest ? t("compatibilityPluginSame", { version: current }) : t("compatibilityPluginDifferent", {
				current,
				latest
			});
		}
		async function copyAgentPrompt(prompt) {
			try {
				if (navigator.clipboard?.writeText === void 0) return false;
				await navigator.clipboard.writeText(prompt);
				return true;
			} catch {
				return false;
			}
		}
		function safeReleaseUrl(value) {
			try {
				const url = new URL(value);
				return url.protocol === "https:" && url.hostname === "github.com" ? url.href : void 0;
			} catch {
				return;
			}
		}
		function renderInlineMarkdown(text, keyPrefix, t) {
			const tokens = /(?:\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\)|https:\/\/[^\s<]+)/gu;
			const children = [];
			let lastIndex = 0;
			let match;
			let tokenIndex = 0;
			while ((match = tokens.exec(text)) !== null) {
				if (match.index > lastIndex) children.push(text.slice(lastIndex, match.index));
				const token = match[0];
				const bold = /^\*\*([^*]+)\*\*$/u.exec(token);
				const markdownLink = /^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/u.exec(token);
				const bareUrl = /^https:\/\/[^\s<]+$/u.test(token) ? token.replace(/[.,]$/u, "") : void 0;
				if (bold !== null) children.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: bold[1] ?? "" }, `${keyPrefix}-bold-${tokenIndex}`));
				else if (markdownLink !== null) {
					const label = markdownLink[1] ?? token;
					const href = markdownLink[2] === void 0 ? void 0 : safeReleaseUrl(markdownLink[2]);
					children.push(href === void 0 ? label : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						href,
						target: "_blank",
						rel: "noopener noreferrer",
						children: label
					}, `${keyPrefix}-link-${tokenIndex}`));
				} else if (bareUrl !== void 0) {
					const href = safeReleaseUrl(bareUrl);
					children.push(href === void 0 ? token : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						href,
						target: "_blank",
						rel: "noopener noreferrer",
						children: t("viewGithubLink")
					}, `${keyPrefix}-url-${tokenIndex}`));
				} else children.push(token);
				lastIndex = match.index + token.length;
				tokenIndex += 1;
			}
			if (lastIndex < text.length) children.push(text.slice(lastIndex));
			return children;
		}
		function renderReleaseNotes(markdown, t) {
			const content = [];
			let bullets = [];
			const flushBullets = () => {
				if (bullets.length === 0) return;
				content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					style: notesListStyle,
					children: bullets
				}, `list-${content.length}`));
				bullets = [];
			};
			markdown.split("\n").forEach((line, index) => {
				const trimmed = line.trim();
				const bullet = /^[-*]\s+(.+)$/u.exec(trimmed);
				const heading = /^#{1,6}\s+(.+)$/u.exec(trimmed);
				const fullChangelog = /^\*\*(Full Changelog|完整变更日志)\*\*:\s*(https:\/\/\S+)$/iu.exec(trimmed);
				if (bullet !== null) bullets.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: renderInlineMarkdown(bullet[1] ?? "", `item-${index}`, t) }, `item-${index}`));
				else if (heading !== null) {
					flushBullets();
					const headingText = heading[1] ?? "";
					const displayHeading = /^what(?:'s| is)?\s+changed$/iu.test(headingText.trim()) ? t("technicalDetailsHeading") : headingText;
					content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
						style: notesHeadingStyle,
						children: renderInlineMarkdown(displayHeading, `heading-${index}`, t)
					}, `heading-${index}`));
				} else if (fullChangelog !== null) {
					flushBullets();
					const href = fullChangelog[2] === void 0 ? void 0 : safeReleaseUrl(fullChangelog[2]);
					content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: {
							...bodyStyle$1,
							fontSize: 12,
							lineHeight: "19px"
						},
						children: href === void 0 ? t("viewFullChangelog") : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
							href,
							target: "_blank",
							rel: "noopener noreferrer",
							children: t("viewFullChangelog")
						})
					}, `changelog-${index}`));
				} else if (trimmed !== "") {
					flushBullets();
					content.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: {
							...bodyStyle$1,
							fontSize: 12,
							lineHeight: "19px"
						},
						children: renderInlineMarkdown(trimmed, `paragraph-${index}`, t)
					}, `paragraph-${index}`));
				} else flushBullets();
			});
			flushBullets();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: notesStyle,
				children: content
			});
		}
		function UpdateContents({ updater, t, overlay }) {
			const snapshot = (0, react.useSyncExternalStore)(updater.subscribe, updater.getSnapshot, updater.getSnapshot);
			const latestVersion = snapshot.latestVersion;
			const [technicalDetailsOpen, setTechnicalDetailsOpen] = (0, react.useState)(false);
			const [copied, setCopied] = (0, react.useState)(false);
			const [copyFailed, setCopyFailed] = (0, react.useState)(false);
			const [recheckRequested, setRecheckRequested] = (0, react.useState)(false);
			const noticeKey = latestVersion === void 0 ? void 0 : `${snapshot.currentVersion}:${latestVersion}`;
			const pendingRecheck = recheckRequested && (snapshot.status === "checking" || snapshot.status === "unavailable");
			if (overlay && !pendingRecheck && (snapshot.status !== "update-available" || noticeKey === void 0 || snapshot.dismissedNotice === noticeKey)) return null;
			const available = snapshot.status === "update-available";
			const technicalDetails = available && technicalDetailsOpen;
			const highlights = snapshot.highlights ?? [];
			const agentPrompt = t("agentUpgradePrompt", { repository: OPENAI_CODEX_REPOSITORY_URL });
			const copy = async () => {
				setCopyFailed(false);
				const ok = await copyAgentPrompt(agentPrompt);
				setCopied(ok);
				setCopyFailed(!ok);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: overlay ? {
					...panelStyle,
					...overlayStyle
				} : panelStyle,
				role: overlay ? "status" : "region",
				"aria-label": t("updateHeading"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: rowStyle$2,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							style: titleStyle$1,
							children: available ? t("newVersionAvailable", { version: latestVersion }) : t("updateHeading")
						}), overlay ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$4,
							"aria-label": t("dismissUpdate"),
							onClick: () => {
								setRecheckRequested(false);
								if (noticeKey !== void 0) updater.dismiss(noticeKey);
							},
							children: t("dismissUpdate")
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: pluginVersionSummary(snapshot.currentVersion, latestVersion, t)
					}),
					snapshot.status === "idle" || snapshot.status === "checking" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("checkingForUpdates")
					}) : snapshot.status === "up-to-date" ? recheckRequested ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("upgradeCheckSuccess")
					}) : null : snapshot.status === "unavailable" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("updateCheckUnavailable")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: versionSummaryStyle,
							children: snapshot.versionsBehind === void 0 ? t("versionsBehindUnknown") : t("versionsBehind", { count: snapshot.versionsBehind })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: highlightsStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
								style: titleStyle$1,
								children: t("whatMatters")
							}), highlights.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: bodyStyle$1,
								children: t("noCuratedHighlights")
							}) : highlights.map((highlight) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [highlights.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
								style: bodyStyle$1,
								children: highlight.version
							}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: bodyStyle$1,
								children: t(highlightKeys[highlight.kind])
							})] }, `${highlight.version}:${highlight.kind}`))]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: sectionStyle$1,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									style: titleStyle$1,
									children: t("upgradeStepsHeading")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: bodyStyle$1,
									children: t("agentUpgradeHelp")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: promptRowStyle,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
										style: promptTextStyle,
										children: agentPrompt
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: buttonStyle$4,
										onClick: () => {
											copy();
										},
										children: copied ? t("agentPromptCopied") : t("copyForAgent")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: bodyStyle$1,
									children: t("agentUpgradeFinish")
								}),
								copyFailed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: statusStyle$1,
									children: t("agentPromptCopyFailed")
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: actionStyle,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: primaryButtonStyle$1,
										onClick: () => {
											setRecheckRequested(true);
											updater.refresh(true);
										},
										children: t("recheckAfterUpgrade")
									})
								}),
								recheckRequested && snapshot.status === "update-available" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: statusStyle$1,
									children: t("upgradeStillAvailable", { version: snapshot.currentVersion })
								}) : null
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: linkRowStyle,
							children: [snapshot.releaseUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
								href: snapshot.releaseUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								style: textButtonStyle,
								children: t("openReleasePage")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: textButtonStyle,
								"aria-expanded": technicalDetails,
								onClick: () => {
									setTechnicalDetailsOpen(!technicalDetailsOpen);
								},
								children: technicalDetails ? t("hideTechnicalDetails") : t("viewTechnicalDetails")
							})]
						}),
						technicalDetails ? snapshot.releaseNotes === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle$1,
							children: t("releaseNotesUnavailable")
						}) : renderReleaseNotes(snapshot.releaseNotes, t) : null
					] }),
					snapshot.checkedAt === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle$1,
						children: t("updateLastChecked", { time: new Date(snapshot.checkedAt).toLocaleString() })
					}),
					!overlay || !available ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...rowStyle$2,
							justifyContent: "flex-end"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$4,
							disabled: snapshot.status === "checking",
							onClick: () => {
								setRecheckRequested(true);
								updater.refresh(true);
							},
							children: snapshot.status === "checking" ? t("checkingForUpdates") : t("checkForUpdates")
						})
					}) : null
				]
			});
		}
		/** Persistent frame-wide update reminder registered in DSH's shell.overlay slot. */
		function OpenAICodexUpdateOverlay(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UpdateContents, {
				...props,
				overlay: true
			});
		}
		/** Settings-page update information and manual check controls. */
		function OpenAICodexUpdateSettings(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UpdateContents, {
				...props,
				overlay: false
			});
		}
		// src/version.ts
		const CODEX_CONNECT_VERSION = "0.2.0-alpha.25";
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/constants.js
		var require_constants = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			module.exports = {
				MAX_LENGTH: 256,
				MAX_SAFE_COMPONENT_LENGTH: 16,
				MAX_SAFE_BUILD_LENGTH: 250,
				MAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER || 9007199254740991,
				WHITESPACE_CHARACTERS: [
					"	",
					"\n",
					"\v",
					"\f",
					"\r",
					" ",
					"\xA0",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					" ",
					"\u2028",
					"\u2029",
					" ",
					" ",
					"　",
					"﻿"
				],
				RELEASE_TYPES: [
					"major",
					"premajor",
					"minor",
					"preminor",
					"patch",
					"prepatch",
					"prerelease"
				],
				SEMVER_SPEC_VERSION: "2.0.0",
				FLAG_INCLUDE_PRERELEASE: 1,
				FLAG_LOOSE: 2
			};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/debug.js
		var require_debug = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			module.exports = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/re.js
		var require_re = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const { MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH, MAX_LENGTH } = require_constants();
			const debug = require_debug();
			exports = module.exports = {};
			const re = exports.re = [];
			const safeRe = exports.safeRe = [];
			const src = exports.src = [];
			const safeSrc = exports.safeSrc = [];
			const t = exports.t = {};
			let R = 0;
			const LETTERDASHNUMBER = "[a-zA-Z0-9-]";
			const safeRegexReplacements = [
				["\\s", 1],
				["\\d", MAX_LENGTH],
				[LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
			];
			const makeSafeRegex = (value) => {
				for (const [token, max] of safeRegexReplacements) value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
				return value;
			};
			const createToken = (name, value, isGlobal) => {
				const safe = makeSafeRegex(value);
				const index = R++;
				debug(name, index, value);
				t[name] = index;
				src[index] = value;
				safeSrc[index] = safe;
				re[index] = new RegExp(value, isGlobal ? "g" : void 0);
				safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
			};
			createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
			createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
			createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
			createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
			createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
			createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
			createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
			createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
			createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
			createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
			createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
			createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
			createToken("FULL", `^${src[t.FULLPLAIN]}$`);
			createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
			createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
			createToken("GTLT", "((?:<|>)?=?)");
			createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
			createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
			createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
			createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
			createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
			createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
			createToken("COERCEPLAIN", `(^|[^\\d])(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
			createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
			createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
			createToken("COERCERTL", src[t.COERCE], true);
			createToken("COERCERTLFULL", src[t.COERCEFULL], true);
			createToken("LONETILDE", "(?:~>?)");
			createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
			exports.tildeTrimReplace = "$1~";
			createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
			createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
			createToken("LONECARET", "(?:\\^)");
			createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
			exports.caretTrimReplace = "$1^";
			createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
			createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
			createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
			createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
			createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
			exports.comparatorTrimReplace = "$1$2$3";
			createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
			createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
			createToken("STAR", "(<|>)?=?\\s*\\*");
			createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
			createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/parse-options.js
		var require_parse_options = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const looseOption = Object.freeze({ loose: true });
			const emptyOpts = Object.freeze({});
			const parseOptions = (options) => {
				if (!options) return emptyOpts;
				if (typeof options !== "object") return looseOption;
				return options;
			};
			module.exports = parseOptions;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/identifiers.js
		var require_identifiers = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const numeric = /^[0-9]+$/;
			const compareIdentifiers = (a, b) => {
				if (typeof a === "number" && typeof b === "number") return a === b ? 0 : a < b ? -1 : 1;
				const anum = numeric.test(a);
				const bnum = numeric.test(b);
				if (anum && bnum) {
					a = +a;
					b = +b;
				}
				return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
			};
			const rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
			module.exports = {
				compareIdentifiers,
				rcompareIdentifiers
			};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/semver.js
		var require_semver$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const debug = require_debug();
			const { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
			const { safeRe: re, t } = require_re();
			const parseOptions = require_parse_options();
			const { compareIdentifiers } = require_identifiers();
			const isPrereleaseIdentifier = (prerelease, identifier) => {
				const identifiers = identifier.split(".");
				if (identifiers.length > prerelease.length) return false;
				for (let i = 0; i < identifiers.length; i++) if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) return false;
				return true;
			};
			module.exports = class SemVer {
				constructor(version, options) {
					options = parseOptions(options);
					if (version instanceof SemVer) {
						if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) return version;
						else version = version.version;
					} else if (typeof version !== "string") throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
					if (version.length > MAX_LENGTH) throw new TypeError(`version is longer than ${MAX_LENGTH} characters`);
					debug("SemVer", version, options);
					this.options = options;
					this.loose = !!options.loose;
					this.includePrerelease = !!options.includePrerelease;
					const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
					if (!m) throw new TypeError(`Invalid Version: ${version}`);
					this.raw = version;
					this.major = +m[1];
					this.minor = +m[2];
					this.patch = +m[3];
					if (this.major > MAX_SAFE_INTEGER || this.major < 0) throw new TypeError("Invalid major version");
					if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) throw new TypeError("Invalid minor version");
					if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) throw new TypeError("Invalid patch version");
					if (!m[4]) this.prerelease = [];
					else this.prerelease = m[4].split(".").map((id) => {
						if (/^[0-9]+$/.test(id)) {
							const num = +id;
							if (num >= 0 && num < MAX_SAFE_INTEGER) return num;
						}
						return id;
					});
					this.build = m[5] ? m[5].split(".") : [];
					this.format();
				}
				format() {
					this.version = `${this.major}.${this.minor}.${this.patch}`;
					if (this.prerelease.length) this.version += `-${this.prerelease.join(".")}`;
					return this.version;
				}
				toString() {
					return this.version;
				}
				compare(other) {
					debug("SemVer.compare", this.version, this.options, other);
					if (!(other instanceof SemVer)) {
						if (typeof other === "string" && other === this.version) return 0;
						other = new SemVer(other, this.options);
					}
					if (other.version === this.version) return 0;
					return this.compareMain(other) || this.comparePre(other);
				}
				compareMain(other) {
					if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
					if (this.major < other.major) return -1;
					if (this.major > other.major) return 1;
					if (this.minor < other.minor) return -1;
					if (this.minor > other.minor) return 1;
					if (this.patch < other.patch) return -1;
					if (this.patch > other.patch) return 1;
					return 0;
				}
				comparePre(other) {
					if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
					if (this.prerelease.length && !other.prerelease.length) return -1;
					else if (!this.prerelease.length && other.prerelease.length) return 1;
					else if (!this.prerelease.length && !other.prerelease.length) return 0;
					let i = 0;
					do {
						const a = this.prerelease[i];
						const b = other.prerelease[i];
						debug("prerelease compare", i, a, b);
						if (a === void 0 && b === void 0) return 0;
						else if (b === void 0) return 1;
						else if (a === void 0) return -1;
						else if (a === b) continue;
						else return compareIdentifiers(a, b);
					} while (++i);
				}
				compareBuild(other) {
					if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
					let i = 0;
					do {
						const a = this.build[i];
						const b = other.build[i];
						debug("build compare", i, a, b);
						if (a === void 0 && b === void 0) return 0;
						else if (b === void 0) return 1;
						else if (a === void 0) return -1;
						else if (a === b) continue;
						else return compareIdentifiers(a, b);
					} while (++i);
				}
				inc(release, identifier, identifierBase) {
					if (release.startsWith("pre")) {
						if (!identifier && identifierBase === false) throw new Error("invalid increment argument: identifier is empty");
						if (identifier) {
							const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
							if (!match || match[1] !== identifier) throw new Error(`invalid identifier: ${identifier}`);
						}
					}
					switch (release) {
						case "premajor":
							this.prerelease.length = 0;
							this.patch = 0;
							this.minor = 0;
							this.major++;
							this.inc("pre", identifier, identifierBase);
							break;
						case "preminor":
							this.prerelease.length = 0;
							this.patch = 0;
							this.minor++;
							this.inc("pre", identifier, identifierBase);
							break;
						case "prepatch":
							this.prerelease.length = 0;
							this.inc("patch", identifier, identifierBase);
							this.inc("pre", identifier, identifierBase);
							break;
						case "prerelease":
							if (this.prerelease.length === 0) this.inc("patch", identifier, identifierBase);
							this.inc("pre", identifier, identifierBase);
							break;
						case "release":
							if (this.prerelease.length === 0) throw new Error(`version ${this.raw} is not a prerelease`);
							this.prerelease.length = 0;
							break;
						case "major":
							if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) this.major++;
							this.minor = 0;
							this.patch = 0;
							this.prerelease = [];
							break;
						case "minor":
							if (this.patch !== 0 || this.prerelease.length === 0) this.minor++;
							this.patch = 0;
							this.prerelease = [];
							break;
						case "patch":
							if (this.prerelease.length === 0) this.patch++;
							this.prerelease = [];
							break;
						case "pre": {
							const base = Number(identifierBase) ? 1 : 0;
							if (this.prerelease.length === 0) this.prerelease = [base];
							else {
								let i = this.prerelease.length;
								while (--i >= 0) if (typeof this.prerelease[i] === "number") {
									this.prerelease[i]++;
									i = -2;
								}
								if (i === -1) {
									if (identifier === this.prerelease.join(".") && identifierBase === false) throw new Error("invalid increment argument: identifier already exists");
									this.prerelease.push(base);
								}
							}
							if (identifier) {
								let prerelease = [identifier, base];
								if (identifierBase === false) prerelease = [identifier];
								if (isPrereleaseIdentifier(this.prerelease, identifier)) {
									const prereleaseBase = this.prerelease[identifier.split(".").length];
									if (isNaN(prereleaseBase)) this.prerelease = prerelease;
								} else this.prerelease = prerelease;
							}
							break;
						}
						default: throw new Error(`invalid increment argument: ${release}`);
					}
					this.raw = this.format();
					if (this.build.length) this.raw += `+${this.build.join(".")}`;
					return this;
				}
			};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/parse.js
		var require_parse = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const parse = (version, options, throwErrors = false) => {
				if (version instanceof SemVer) return version;
				try {
					return new SemVer(version, options);
				} catch (er) {
					if (!throwErrors) return null;
					throw er;
				}
			};
			module.exports = parse;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/valid.js
		var require_valid$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const parse = require_parse();
			const valid = (version, options) => {
				const v = parse(version, options);
				return v ? v.version : null;
			};
			module.exports = valid;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/clean.js
		var require_clean = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const parse = require_parse();
			const clean = (version, options) => {
				const s = parse(version.trim().replace(/^[=v]+/, ""), options);
				return s ? s.version : null;
			};
			module.exports = clean;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/inc.js
		var require_inc = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const inc = (version, release, options, identifier, identifierBase) => {
				if (typeof options === "string") {
					identifierBase = identifier;
					identifier = options;
					options = void 0;
				}
				try {
					return new SemVer(version instanceof SemVer ? version.version : version, options).inc(release, identifier, identifierBase).version;
				} catch (er) {
					return null;
				}
			};
			module.exports = inc;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/diff.js
		var require_diff = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const parse = require_parse();
			const diff = (version1, version2) => {
				const v1 = parse(version1, null, true);
				const v2 = parse(version2, null, true);
				const comparison = v1.compare(v2);
				if (comparison === 0) return null;
				const v1Higher = comparison > 0;
				const highVersion = v1Higher ? v1 : v2;
				const lowVersion = v1Higher ? v2 : v1;
				const highHasPre = !!highVersion.prerelease.length;
				if (!!lowVersion.prerelease.length && !highHasPre) {
					if (!lowVersion.patch && !lowVersion.minor) return "major";
					if (lowVersion.compareMain(highVersion) === 0) {
						if (lowVersion.minor && !lowVersion.patch) return "minor";
						return "patch";
					}
				}
				const prefix = highHasPre ? "pre" : "";
				if (v1.major !== v2.major) return prefix + "major";
				if (v1.minor !== v2.minor) return prefix + "minor";
				if (v1.patch !== v2.patch) return prefix + "patch";
				return "prerelease";
			};
			module.exports = diff;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/major.js
		var require_major = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const major = (a, loose) => new SemVer(a, loose).major;
			module.exports = major;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/minor.js
		var require_minor = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const minor = (a, loose) => new SemVer(a, loose).minor;
			module.exports = minor;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/patch.js
		var require_patch = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const patch = (a, loose) => new SemVer(a, loose).patch;
			module.exports = patch;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/prerelease.js
		var require_prerelease = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const parse = require_parse();
			const prerelease = (version, options) => {
				const parsed = parse(version, options);
				return parsed && parsed.prerelease.length ? parsed.prerelease : null;
			};
			module.exports = prerelease;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare.js
		var require_compare = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
			module.exports = compare;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rcompare.js
		var require_rcompare = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const rcompare = (a, b, loose) => compare(b, a, loose);
			module.exports = rcompare;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-loose.js
		var require_compare_loose = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const compareLoose = (a, b) => compare(a, b, true);
			module.exports = compareLoose;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-build.js
		var require_compare_build = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const compareBuild = (a, b, loose) => {
				const versionA = new SemVer(a, loose);
				const versionB = new SemVer(b, loose);
				return versionA.compare(versionB) || versionA.compareBuild(versionB);
			};
			module.exports = compareBuild;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/sort.js
		var require_sort = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compareBuild = require_compare_build();
			const sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
			module.exports = sort;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rsort.js
		var require_rsort = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compareBuild = require_compare_build();
			const rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
			module.exports = rsort;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gt.js
		var require_gt = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const gt = (a, b, loose) => compare(a, b, loose) > 0;
			module.exports = gt;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lt.js
		var require_lt = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const lt = (a, b, loose) => compare(a, b, loose) < 0;
			module.exports = lt;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/eq.js
		var require_eq = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const eq = (a, b, loose) => compare(a, b, loose) === 0;
			module.exports = eq;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/neq.js
		var require_neq = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const neq = (a, b, loose) => compare(a, b, loose) !== 0;
			module.exports = neq;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gte.js
		var require_gte = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const gte = (a, b, loose) => compare(a, b, loose) >= 0;
			module.exports = gte;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lte.js
		var require_lte = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const compare = require_compare();
			const lte = (a, b, loose) => compare(a, b, loose) <= 0;
			module.exports = lte;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/cmp.js
		var require_cmp = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const eq = require_eq();
			const neq = require_neq();
			const gt = require_gt();
			const gte = require_gte();
			const lt = require_lt();
			const lte = require_lte();
			const cmp = (a, op, b, loose) => {
				switch (op) {
					case "===":
						if (typeof a === "object") a = a.version;
						if (typeof b === "object") b = b.version;
						return a === b;
					case "!==":
						if (typeof a === "object") a = a.version;
						if (typeof b === "object") b = b.version;
						return a !== b;
					case "":
					case "=":
					case "==": return eq(a, b, loose);
					case "!=": return neq(a, b, loose);
					case ">": return gt(a, b, loose);
					case ">=": return gte(a, b, loose);
					case "<": return lt(a, b, loose);
					case "<=": return lte(a, b, loose);
					default: throw new TypeError(`Invalid operator: ${op}`);
				}
			};
			module.exports = cmp;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/coerce.js
		var require_coerce = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const parse = require_parse();
			const { safeRe: re, t } = require_re();
			const coerce = (version, options) => {
				if (version instanceof SemVer) return version;
				if (typeof version === "number") version = String(version);
				if (typeof version !== "string") return null;
				options = options || {};
				let match = null;
				if (!options.rtl) match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
				else {
					const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
					let next;
					while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
						if (!match || next.index + next[0].length !== match.index + match[0].length) match = next;
						coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
					}
					coerceRtlRegex.lastIndex = -1;
				}
				if (match === null) return null;
				const major = match[2];
				const minor = match[3] || "0";
				const patch = match[4] || "0";
				const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
				const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
				return parse(`${major}.${minor}.${patch}${prerelease}${build}`, options);
			};
			module.exports = coerce;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/truncate.js
		var require_truncate = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const parse = require_parse();
			const constants = require_constants();
			const SemVer = require_semver$1();
			const truncate = (version, truncation, options) => {
				if (!constants.RELEASE_TYPES.includes(truncation)) return null;
				const clonedVersion = cloneInputVersion(version, options);
				return clonedVersion && doTruncation(clonedVersion, truncation);
			};
			const cloneInputVersion = (version, options) => {
				const versionStringToParse = version instanceof SemVer ? version.version : version;
				return parse(versionStringToParse, options);
			};
			const doTruncation = (version, truncation) => {
				if (isPrerelease(truncation)) return version.version;
				version.prerelease = [];
				switch (truncation) {
					case "major":
						version.minor = 0;
						version.patch = 0;
						break;
					case "minor": version.patch = 0;
				}
				return version.format();
			};
			const isPrerelease = (type) => {
				return type.startsWith("pre");
			};
			module.exports = truncate;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/lrucache.js
		var require_lrucache = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			var LRUCache = class {
				constructor() {
					this.max = 1e3;
					this.map = /* @__PURE__ */ new Map();
				}
				get(key) {
					const value = this.map.get(key);
					if (value === void 0) return;
					else {
						this.map.delete(key);
						this.map.set(key, value);
						return value;
					}
				}
				delete(key) {
					return this.map.delete(key);
				}
				set(key, value) {
					if (!this.delete(key) && value !== void 0) {
						if (this.map.size >= this.max) {
							const firstKey = this.map.keys().next().value;
							this.delete(firstKey);
						}
						this.map.set(key, value);
					}
					return this;
				}
			};
			module.exports = LRUCache;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js
		var require_trim_comparator_whitespace = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const { MAX_LENGTH, MAX_SAFE_BUILD_LENGTH, WHITESPACE_CHARACTERS } = require_constants();
			/**
			* Remembers the last two rows of digits so their characters need not be reread.
			* Positions start at -1 until a row has been found.
			*
			* @typedef {object} DigitRunCache
			* @property {number} start The first character of the most recently found row.
			* @property {number} end The position after that row's last character.
			* @property {number} previousStart The first character of the previous row.
			* @property {number} previousEnd The position after the previous row.
			*/
			const whitespace = /* @__PURE__ */ new Uint8Array(65536);
			for (const char of WHITESPACE_CHARACTERS) whitespace[char.charCodeAt(0)] = 1;
			/**
			* Checks whether a character is whitespace, like a space, tab, or newline.
			* Looking past the end of the string returns false.
			*
			* @param {string|undefined} char One character, or undefined past the string's end.
			* @returns {boolean} Whether the character is whitespace.
			* @example isWhitespace(' ') // true
			* @example isWhitespace('1') // false
			*/
			const isWhitespace = (char) => char !== void 0 && whitespace[char.charCodeAt(0)] === 1;
			/**
			* Checks for v, =, or whitespace before the version number.
			* These are historical version prefixes, not range operators:
			* < and > are handled separately, as are tilde and caret ranges.
			*
			* @param {string|undefined} char One character to check.
			* @returns {boolean} Whether the character can belong to a version prefix.
			* @example isVersionPrefix('=') // true
			* @example isVersionPrefix('>') // false
			*/
			const isVersionPrefix = (char) => char === "v" || char === "=" || isWhitespace(char);
			/**
			* Checks whether a character is one of the digits 0 through 9.
			*
			* @param {string|undefined} char One character to check.
			* @returns {boolean} Whether the character is an ASCII digit.
			* @example isDigit('7') // true
			* @example isDigit('.') // false
			*/
			const isDigit = (char) => char !== void 0 && char >= "0" && char <= "9";
			/**
			* Checks whether a character is an English letter, uppercase or lowercase.
			*
			* @param {string|undefined} char One character to check.
			* @returns {boolean} Whether the character is an ASCII letter.
			* @example isLetter('b') // true
			* @example isLetter('7') // false
			*/
			const isLetter = (char) => char !== void 0 && (char >= "a" && char <= "z" || char >= "A" && char <= "Z");
			/**
			* Checks for a letter, digit, or hyphen: the characters allowed inside
			* prerelease and build names such as beta-1.
			*
			* @param {string|undefined} char One character to check.
			* @returns {boolean} Whether the character can be part of an identifier.
			* @example isIdentifierCharacter('-') // true
			* @example isIdentifierCharacter('.') // false; dots separate identifiers
			*/
			const isIdentifierCharacter = (char) => isDigit(char) || isLetter(char) || char === "-";
			/**
			* Checks whether a version component can begin here: with a digit or
			* a wildcard such as x, X, or *.
			*
			* @param {string|undefined} char One character to check.
			* @returns {boolean} Whether a number or wildcard can start with this character.
			* @example isVersionStart('x') // true
			* @example isVersionStart('v') // false; v belongs to the prefix
			*/
			const isVersionStart = (char) => isDigit(char) || char === "x" || char === "X" || char === "*";
			/**
			* Finds the end of a row of digits, but returns no more than limit digits.
			* Remembers the last two rows so looking at them again does not reread them.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position of the first character to check.
			* @param {number} limit The most digit characters the returned match can include.
			* @param {DigitRunCache} digitRuns Shared cache of digit-run positions, updated in place.
			* @returns {number} The position after the matched digits, or start if none match.
			* @example findDigitsEndIndex('123abc', 0, 10, digitRuns) // 3, pointing at a
			* @example findDigitsEndIndex('123abc', 0, 2, digitRuns) // 2, pointing at the unread 3
			*/
			const findDigitsEndIndex = (range, start, limit, digitRuns) => {
				if (!isDigit(range[start])) return start;
				if (start >= digitRuns.start && start < digitRuns.end) return Math.min(start + limit, digitRuns.end);
				if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) return Math.min(start + limit, digitRuns.previousEnd);
				let end = start + 1;
				while (isDigit(range[end])) end++;
				digitRuns.previousStart = digitRuns.start;
				digitRuns.previousEnd = digitRuns.end;
				digitRuns.start = start;
				digitRuns.end = end;
				return Math.min(start + limit, end);
			};
			/**
			* Reads a number using the old regex's length and leading-zero rules.
			* Strict mode reads just the first zero in 012; loose mode can read all three.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the number should begin.
			* @param {boolean} loose Whether to allow leading zeros.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the matched digits, not their numeric value.
			* @example findVersionNumberEndIndex('012', 0, false, digitRuns) // 1
			* @example findVersionNumberEndIndex('012', 0, true, digitRuns) // 3
			*/
			const findVersionNumberEndIndex = (range, start, loose, digitRuns) => {
				if (!loose && range[start] === "0") return start + 1;
				return findDigitsEndIndex(range, start, loose ? MAX_LENGTH : MAX_LENGTH + 1, digitRuns);
			};
			/**
			* Reads one piece of a prerelease name, such as beta or 1 in beta.1.
			* Tries the letter-or-hyphen form first, then the number-only form.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the identifier should begin.
			* @param {boolean} loose Whether numeric identifiers may have leading zeros.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the identifier, or start if none matches.
			* @example findPrereleaseIdentifierEndIndex('beta.1', 0, false, digitRuns) // 4, at the dot
			* @example findPrereleaseIdentifierEndIndex('001beta', 0, false, digitRuns) // 7
			*/
			const findPrereleaseIdentifierEndIndex = (range, start, loose, digitRuns) => {
				const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH, digitRuns);
				if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
					let end = digitsEnd + 1;
					const limit = end + MAX_SAFE_BUILD_LENGTH;
					while (end < limit && isIdentifierCharacter(range[end])) end++;
					return end;
				}
				return findVersionNumberEndIndex(range, start, loose, digitRuns);
			};
			/**
			* Reads a prerelease suffix such as -beta.1, one dot-separated piece at a time.
			* Loose mode also allows the name without its opening hyphen.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the suffix should begin, including -.
			* @param {boolean} loose Whether the opening hyphen is optional and zeros allowed.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the matched suffix, or start if absent.
			* @example findPrereleaseEndIndex('-beta.1+sha', 0, false, digitRuns) // 7, at the plus
			* @example findPrereleaseEndIndex('beta', 0, false, digitRuns) // 0; no opening hyphen
			*/
			const findPrereleaseEndIndex = (range, start, loose, digitRuns) => {
				const hyphen = range[start] === "-";
				if (!loose && !hyphen) return start;
				const identifierStart = start + (hyphen ? 1 : 0);
				let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
				if (end === identifierStart) {
					if (!loose || !hyphen) return start;
					end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
				}
				while (range[end] === ".") {
					const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
					if (next === end + 1) break;
					end = next;
				}
				return end;
			};
			/**
			* Reads one build-name piece, such as sha or 123 in +sha.123.
			* Stops at a disallowed character or the old regex's length limit.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the identifier should begin.
			* @returns {number} The position after the identifier, or start if none matches.
			* @example findBuildIdentifierEndIndex('sha.123', 0) // 3, at the dot
			* @example findBuildIdentifierEndIndex('001', 0) // 3; leading zeros are allowed
			*/
			const findBuildIdentifierEndIndex = (range, start) => {
				let end = start;
				while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) end++;
				return end;
			};
			/**
			* Reads optional build metadata such as +sha.123.
			* Leaves the position unchanged if there is no plus sign followed by a name.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the opening + should be.
			* @returns {number} The position after the matched metadata, or start if absent.
			* @example findBuildEndIndex('+sha.123 <2', 0) // 8, at the space
			* @example findBuildEndIndex('+', 0) // 0; a plus sign alone is not a match
			*/
			const findBuildEndIndex = (range, start) => {
				if (range[start] !== "+") return start;
				let end = findBuildIdentifierEndIndex(range, start + 1);
				if (end === start + 1) return start;
				while (range[end] === ".") {
					const next = findBuildIdentifierEndIndex(range, end + 1);
					if (next === end + 1) break;
					end = next;
				}
				return end;
			};
			/**
			* Reads three numbers separated by dots, then any prerelease and build suffixes.
			* Uses loose rules, so forms such as 01.02.03beta can match here.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position of the first number, after any prefix.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the version match, or start if none matches.
			* @example findLooseFullVersionEndIndex('1.2.3-beta+sha <2', 0, digitRuns) // 14
			* @example findLooseFullVersionEndIndex('1.2', 0, digitRuns) // 0; needs three numbers
			*/
			const findLooseFullVersionEndIndex = (range, start, digitRuns) => {
				let end = start;
				for (let component = 0; component < 3; component++) {
					const next = findVersionNumberEndIndex(range, end, true, digitRuns);
					if (next === end) return start;
					end = next;
					if (component < 2) {
						if (range[end] !== ".") return start;
						end++;
					}
				}
				const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
				return findBuildEndIndex(range, prereleaseEnd);
			};
			/**
			* Reads one component of a partial or wildcard version, such as 2 or x in 2.x.
			* Numbers use strict leading-zero rules; wildcards take up one character.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position where the component should begin.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the component, or start if none matches.
			* @example findPartialVersionComponentEndIndex('2.x', 0, digitRuns) // 1, at the dot
			* @example findPartialVersionComponentEndIndex('2.x', 2, digitRuns) // 3, after x
			*/
			const findPartialVersionComponentEndIndex = (range, start, digitRuns) => {
				if (isDigit(range[start])) return findVersionNumberEndIndex(range, start, false, digitRuns);
				return isVersionStart(range[start]) ? start + 1 : start;
			};
			/**
			* Reads up to three components, allowing forms such as 1, 1.2, or 1.x.
			* After the third component, also reads any strict prerelease and build suffixes.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position of a number or wildcard, after any prefix.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position after the matched version text.
			* @example findPartialVersionEndIndex('1.x <2', 0, digitRuns) // 3, at the space
			* @example findPartialVersionEndIndex('1.', 0, digitRuns) // 1; the trailing dot is unread
			*/
			const findPartialVersionEndIndex = (range, start, digitRuns) => {
				let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
				for (let component = 0; component < 2; component++) {
					if (range[end] !== ".") return end;
					const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
					if (next === end + 1) return end;
					end = next;
				}
				const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
				return findBuildEndIndex(range, prereleaseEnd);
			};
			/**
			* Finds where a version match ends, without deciding whether the range is valid.
			* Tries a loose full version first, then a partial or wildcard version, just
			* like the old regex's LOOSEPLAIN and XRANGEPLAIN alternatives.
			*
			* @param {string} range The text to read; it is not changed.
			* @param {number} start The position of a number or wildcard, after any prefix.
			* @param {DigitRunCache} digitRuns Shared digit-run cache, updated as needed.
			* @returns {number} The position where scanning the next candidate can resume.
			* @example findVersionEndIndex('1.2.3 <2', 0, digitRuns) // 5, at the space
			* @example findVersionEndIndex('1.x <2', 0, digitRuns) // 3, at the space
			*/
			const findVersionEndIndex = (range, start, digitRuns) => {
				const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
				return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
			};
			/**
			* Finds the one whitespace character the old replacement would remove.
			* Keeps leading whitespace, skips an optional operator, and checks immediately
			* after it. Returns -1 if there is nothing to remove.
			*
			* @param {string} range The text containing a candidate already found by the caller.
			* @param {number} matchStart The candidate's position, including leading whitespace.
			* @returns {number} The position of the removable whitespace, or -1 if absent.
			* @example findRemovableWhitespaceIndex(' > 1', 0) // 2; keep the space at position 0
			* @example findRemovableWhitespaceIndex('>1', 0) // -1
			*/
			const findRemovableWhitespaceIndex = (range, matchStart) => {
				let position = matchStart;
				if (isWhitespace(range[position])) position++;
				if (range[position] === "<" || range[position] === ">") position++;
				if (range[position] === "=") position++;
				return isWhitespace(range[position]) ? position : -1;
			};
			/**
			* Joins an operator to its version, turning > 1.2.3 into >1.2.3.
			* Copies everything else according to the old regex's matching rules.
			* Moves forward through prefixes and whole versions to avoid repeatedly
			* searching the same characters on long inputs.
			*
			* @param {string} range The range text to process; the original string is unchanged.
			* @returns {string} The range with matched operator whitespace removed.
			* @example trimComparatorWhitespace('> 1.2.3 < 2') // '>1.2.3 <2'
			* @example trimComparatorWhitespace('> invalid') // '> invalid'
			*/
			const trimComparatorWhitespace = (range) => {
				let result = "";
				let copyFrom = 0;
				let cursor = 0;
				const digitRuns = {
					start: -1,
					end: -1,
					previousStart: -1,
					previousEnd: -1
				};
				while (cursor < range.length) {
					const matchStart = cursor;
					if (range[cursor] === "<" || range[cursor] === ">") cursor++;
					else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
						cursor++;
						continue;
					}
					while (cursor < range.length && isVersionPrefix(range[cursor])) cursor++;
					if (!isVersionStart(range[cursor])) continue;
					const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
					if (whitespacePosition !== -1) {
						result += range.slice(copyFrom, whitespacePosition);
						copyFrom = whitespacePosition + 1;
					}
					cursor = findVersionEndIndex(range, cursor, digitRuns);
				}
				return result + range.slice(copyFrom);
			};
			module.exports = trimComparatorWhitespace;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/range.js
		var require_range = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SPACE_CHARACTERS = /\s+/g;
			module.exports = class Range {
				constructor(range, options) {
					options = parseOptions(options);
					if (range instanceof Range) {
						if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) return range;
						else return new Range(range.raw, options);
					}
					if (range instanceof Comparator) {
						this.raw = range.value;
						this.set = [[range]];
						this.formatted = void 0;
						return this;
					}
					this.options = options;
					this.loose = !!options.loose;
					this.includePrerelease = !!options.includePrerelease;
					this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
					this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
					if (!this.set.length) throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
					if (this.set.length > 1) {
						const first = this.set[0];
						this.set = this.set.filter((c) => !isNullSet(c[0]));
						if (this.set.length === 0) this.set = [first];
						else if (this.set.length > 1) {
							for (const c of this.set) if (c.length === 1 && isAny(c[0])) {
								this.set = [c];
								break;
							}
						}
					}
					this.formatted = void 0;
				}
				get range() {
					if (this.formatted === void 0) {
						this.formatted = "";
						for (let i = 0; i < this.set.length; i++) {
							if (i > 0) this.formatted += "||";
							const comps = this.set[i];
							for (let k = 0; k < comps.length; k++) {
								if (k > 0) this.formatted += " ";
								this.formatted += comps[k].toString().trim();
							}
						}
					}
					return this.formatted;
				}
				format() {
					return this.range;
				}
				toString() {
					return this.range;
				}
				parseRange(range) {
					range = range.replace(BUILDSTRIPRE, "");
					const memoKey = ((this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE)) + ":" + range;
					const cached = cache.get(memoKey);
					if (cached) return cached;
					const loose = this.options.loose;
					const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
					range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
					debug("hyphen replace", range);
					range = trimComparatorWhitespace(range);
					debug("comparator trim", range);
					range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
					debug("tilde trim", range);
					range = range.replace(re[t.CARETTRIM], caretTrimReplace);
					debug("caret trim", range);
					let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
					if (loose) rangeList = rangeList.filter((comp) => {
						debug("loose invalid filter", comp, this.options);
						return !!comp.match(re[t.COMPARATORLOOSE]);
					});
					debug("range list", rangeList);
					const rangeMap = /* @__PURE__ */ new Map();
					const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
					for (const comp of comparators) {
						if (isNullSet(comp)) return [comp];
						rangeMap.set(comp.value, comp);
					}
					if (rangeMap.size > 1 && rangeMap.has("")) rangeMap.delete("");
					const result = [...rangeMap.values()];
					cache.set(memoKey, result);
					return result;
				}
				intersects(range, options) {
					if (!(range instanceof Range)) throw new TypeError("a Range is required");
					return this.set.some((thisComparators) => {
						return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
							return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
								return rangeComparators.every((rangeComparator) => {
									return thisComparator.intersects(rangeComparator, options);
								});
							});
						});
					});
				}
				test(version) {
					if (!version) return false;
					if (typeof version === "string") try {
						version = new SemVer(version, this.options);
					} catch (er) {
						return false;
					}
					for (let i = 0; i < this.set.length; i++) if (testSet(this.set[i], version, this.options)) return true;
					return false;
				}
			};
			const cache = new (require_lrucache())();
			const parseOptions = require_parse_options();
			const Comparator = require_comparator();
			const debug = require_debug();
			const SemVer = require_semver$1();
			const trimComparatorWhitespace = require_trim_comparator_whitespace();
			const { safeRe: re, src, t, tildeTrimReplace, caretTrimReplace } = require_re();
			const { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
			const BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
			const isNullSet = (c) => c.value === "<0.0.0-0";
			const isAny = (c) => c.value === "";
			const isSatisfiable = (comparators, options) => {
				let result = true;
				const remainingComparators = comparators.slice();
				let testComparator = remainingComparators.pop();
				while (result && remainingComparators.length) {
					result = remainingComparators.every((otherComparator) => {
						return testComparator.intersects(otherComparator, options);
					});
					testComparator = remainingComparators.pop();
				}
				return result;
			};
			const parseComparator = (comp, options) => {
				comp = comp.replace(re[t.BUILD], "");
				debug("comp", comp, options);
				comp = replaceCarets(comp, options);
				debug("caret", comp);
				comp = replaceTildes(comp, options);
				debug("tildes", comp);
				comp = replaceXRanges(comp, options);
				debug("xrange", comp);
				comp = replaceStars(comp, options);
				debug("stars", comp);
				return comp;
			};
			const isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
			const invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
			const replaceTildes = (comp, options) => {
				return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
			};
			const replaceTilde = (comp, options) => {
				const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
				const z = options.includePrerelease ? "-0" : "";
				return comp.replace(r, (_, M, m, p, pr) => {
					debug("tilde", comp, _, M, m, p, pr);
					let ret;
					if (isX(M)) ret = "";
					else if (isX(m)) ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
					else if (isX(p)) ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
					else if (pr) {
						debug("replaceTilde pr", pr);
						ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
					} else ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
					debug("tilde return", ret);
					return ret;
				});
			};
			const replaceCarets = (comp, options) => {
				return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
			};
			const replaceCaret = (comp, options) => {
				debug("caret", comp, options);
				const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
				const z = options.includePrerelease ? "-0" : "";
				return comp.replace(r, (_, M, m, p, pr) => {
					debug("caret", comp, _, M, m, p, pr);
					let ret;
					if (isX(M)) ret = "";
					else if (isX(m)) ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
					else if (isX(p)) {
						if (M === "0") ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
						else ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
					} else if (pr) {
						debug("replaceCaret pr", pr);
						if (M === "0") {
							if (m === "0") ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
							else ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
						} else ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
					} else {
						debug("no pr");
						if (M === "0") {
							if (m === "0") ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
							else ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
						} else ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
					}
					debug("caret return", ret);
					return ret;
				});
			};
			const replaceXRanges = (comp, options) => {
				debug("replaceXRanges", comp, options);
				return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
			};
			const replaceXRange = (comp, options) => {
				comp = comp.trim();
				const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
				return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
					debug("xRange", comp, ret, gtlt, M, m, p, pr);
					if (invalidXRangeOrder(M, m, p)) return comp;
					const xM = isX(M);
					const xm = xM || isX(m);
					const xp = xm || isX(p);
					const anyX = xp;
					if (gtlt === "=" && anyX) gtlt = "";
					pr = options.includePrerelease ? "-0" : "";
					if (xM) {
						if (gtlt === ">" || gtlt === "<") ret = "<0.0.0-0";
						else ret = "*";
					} else if (gtlt && anyX) {
						if (xm) m = 0;
						p = 0;
						if (gtlt === ">") {
							gtlt = ">=";
							if (xm) {
								M = +M + 1;
								m = 0;
								p = 0;
							} else {
								m = +m + 1;
								p = 0;
							}
						} else if (gtlt === "<=") {
							gtlt = "<";
							if (xm) M = +M + 1;
							else m = +m + 1;
						}
						if (gtlt === "<") pr = "-0";
						ret = `${gtlt + M}.${m}.${p}${pr}`;
					} else if (xm) ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
					else if (xp) ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
					debug("xRange return", ret);
					return ret;
				});
			};
			const replaceStars = (comp, options) => {
				debug("replaceStars", comp, options);
				return comp.trim().replace(re[t.STAR], "");
			};
			const replaceGTE0 = (comp, options) => {
				debug("replaceGTE0", comp, options);
				return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
			};
			const hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
				if (isX(fM)) from = "";
				else if (isX(fm)) from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
				else if (isX(fp)) from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
				else if (fpr) from = `>=${from}`;
				else from = `>=${from}${incPr ? "-0" : ""}`;
				if (isX(tM)) to = "";
				else if (isX(tm)) to = `<${+tM + 1}.0.0-0`;
				else if (isX(tp)) to = `<${tM}.${+tm + 1}.0-0`;
				else if (tpr) to = `<=${tM}.${tm}.${tp}-${tpr}`;
				else if (incPr) to = `<${tM}.${tm}.${+tp + 1}-0`;
				else to = `<=${to}`;
				return `${from} ${to}`.trim();
			};
			const testSet = (set, version, options) => {
				for (let i = 0; i < set.length; i++) if (!set[i].test(version)) return false;
				if (version.prerelease.length && !options.includePrerelease) {
					for (let i = 0; i < set.length; i++) {
						debug(set[i].semver);
						if (set[i].semver === Comparator.ANY) continue;
						if (set[i].semver.prerelease.length > 0) {
							const allowed = set[i].semver;
							if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) return true;
						}
					}
					return false;
				}
				return true;
			};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/comparator.js
		var require_comparator = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const ANY = Symbol("SemVer ANY");
			module.exports = class Comparator {
				static get ANY() {
					return ANY;
				}
				constructor(comp, options) {
					options = parseOptions(options);
					if (comp instanceof Comparator) {
						if (comp.loose === !!options.loose) return comp;
						else comp = comp.value;
					}
					comp = comp.trim().split(/\s+/).join(" ");
					debug("comparator", comp, options);
					this.options = options;
					this.loose = !!options.loose;
					this.parse(comp);
					if (this.semver === ANY) this.value = "";
					else this.value = this.operator + this.semver.version;
					debug("comp", this);
				}
				parse(comp) {
					const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
					const m = comp.match(r);
					if (!m) throw new TypeError(`Invalid comparator: ${comp}`);
					this.operator = m[1] !== void 0 ? m[1] : "";
					if (this.operator === "=") this.operator = "";
					if (!m[2]) this.semver = ANY;
					else this.semver = new SemVer(m[2], this.options.loose);
				}
				toString() {
					return this.value;
				}
				test(version) {
					debug("Comparator.test", version, this.options.loose);
					if (this.semver === ANY || version === ANY) return true;
					if (typeof version === "string") try {
						version = new SemVer(version, this.options);
					} catch (er) {
						return false;
					}
					return cmp(version, this.operator, this.semver, this.options);
				}
				intersects(comp, options) {
					if (!(comp instanceof Comparator)) throw new TypeError("a Comparator is required");
					if (this.operator === "") {
						if (this.value === "") return true;
						return new Range(comp.value, options).test(this.value);
					} else if (comp.operator === "") {
						if (comp.value === "") return true;
						return new Range(this.value, options).test(comp.semver);
					}
					options = parseOptions(options);
					if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) return false;
					if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) return false;
					if (this.operator.startsWith(">") && comp.operator.startsWith(">")) return true;
					if (this.operator.startsWith("<") && comp.operator.startsWith("<")) return true;
					if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) return true;
					if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) return true;
					if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) return true;
					return false;
				}
			};
			const parseOptions = require_parse_options();
			const { safeRe: re, t } = require_re();
			const cmp = require_cmp();
			const debug = require_debug();
			const SemVer = require_semver$1();
			const Range = require_range();
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/satisfies.js
		var require_satisfies = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const Range = require_range();
			const satisfies = (version, range, options) => {
				try {
					range = new Range(range, options);
				} catch (er) {
					return false;
				}
				return range.test(version);
			};
			module.exports = satisfies;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/to-comparators.js
		var require_to_comparators = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const Range = require_range();
			const toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
			module.exports = toComparators;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/max-satisfying.js
		var require_max_satisfying = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const Range = require_range();
			const maxSatisfying = (versions, range, options) => {
				let max = null;
				let maxSV = null;
				let rangeObj = null;
				try {
					rangeObj = new Range(range, options);
				} catch (er) {
					return null;
				}
				versions.forEach((v) => {
					if (rangeObj.test(v)) {
						if (!max || maxSV.compare(v) === -1) {
							max = v;
							maxSV = new SemVer(max, options);
						}
					}
				});
				return max;
			};
			module.exports = maxSatisfying;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-satisfying.js
		var require_min_satisfying = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const Range = require_range();
			const minSatisfying = (versions, range, options) => {
				let min = null;
				let minSV = null;
				let rangeObj = null;
				try {
					rangeObj = new Range(range, options);
				} catch (er) {
					return null;
				}
				versions.forEach((v) => {
					if (rangeObj.test(v)) {
						if (!min || minSV.compare(v) === 1) {
							min = v;
							minSV = new SemVer(min, options);
						}
					}
				});
				return min;
			};
			module.exports = minSatisfying;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-version.js
		var require_min_version = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const Range = require_range();
			const gt = require_gt();
			const minVersion = (range, loose) => {
				range = new Range(range, loose);
				let minver = new SemVer("0.0.0");
				if (range.test(minver)) return minver;
				minver = new SemVer("0.0.0-0");
				if (range.test(minver)) return minver;
				minver = null;
				for (let i = 0; i < range.set.length; ++i) {
					const comparators = range.set[i];
					let setMin = null;
					comparators.forEach((comparator) => {
						const compver = new SemVer(comparator.semver.version);
						switch (comparator.operator) {
							case ">":
								if (compver.prerelease.length === 0) compver.patch++;
								else compver.prerelease.push(0);
								compver.raw = compver.format();
							case "":
							case ">=":
								if (!setMin || gt(compver, setMin)) setMin = compver;
								break;
							case "<":
							case "<=": break;
							/* istanbul ignore next */
							default: throw new Error(`Unexpected operation: ${comparator.operator}`);
						}
					});
					if (setMin && (!minver || gt(minver, setMin))) minver = setMin;
				}
				if (minver && range.test(minver)) return minver;
				return null;
			};
			module.exports = minVersion;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/valid.js
		var require_valid = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const Range = require_range();
			const validRange = (range, options) => {
				try {
					return new Range(range, options).range || "*";
				} catch (er) {
					return null;
				}
			};
			module.exports = validRange;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/outside.js
		var require_outside = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const SemVer = require_semver$1();
			const Comparator = require_comparator();
			const { ANY } = Comparator;
			const Range = require_range();
			const satisfies = require_satisfies();
			const gt = require_gt();
			const lt = require_lt();
			const lte = require_lte();
			const gte = require_gte();
			const outside = (version, range, hilo, options) => {
				version = new SemVer(version, options);
				range = new Range(range, options);
				let gtfn, ltefn, ltfn, comp, ecomp;
				switch (hilo) {
					case ">":
						gtfn = gt;
						ltefn = lte;
						ltfn = lt;
						comp = ">";
						ecomp = ">=";
						break;
					case "<":
						gtfn = lt;
						ltefn = gte;
						ltfn = gt;
						comp = "<";
						ecomp = "<=";
						break;
					default: throw new TypeError("Must provide a hilo val of \"<\" or \">\"");
				}
				if (satisfies(version, range, options)) return false;
				for (let i = 0; i < range.set.length; ++i) {
					const comparators = range.set[i];
					let high = null;
					let low = null;
					comparators.forEach((comparator) => {
						if (comparator.semver === ANY) comparator = new Comparator(">=0.0.0");
						high = high || comparator;
						low = low || comparator;
						if (gtfn(comparator.semver, high.semver, options)) high = comparator;
						else if (ltfn(comparator.semver, low.semver, options)) low = comparator;
					});
					if (high.operator === comp || high.operator === ecomp) return false;
					if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) return false;
					else if (low.operator === ecomp && ltfn(version, low.semver)) return false;
				}
				return true;
			};
			module.exports = outside;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/gtr.js
		var require_gtr = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const outside = require_outside();
			const gtr = (version, range, options) => outside(version, range, ">", options);
			module.exports = gtr;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/ltr.js
		var require_ltr = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const outside = require_outside();
			const ltr = (version, range, options) => outside(version, range, "<", options);
			module.exports = ltr;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/intersects.js
		var require_intersects = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const Range = require_range();
			const intersects = (r1, r2, options) => {
				r1 = new Range(r1, options);
				r2 = new Range(r2, options);
				return r1.intersects(r2, options);
			};
			module.exports = intersects;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/simplify.js
		var require_simplify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const satisfies = require_satisfies();
			const compare = require_compare();
			module.exports = (versions, range, options) => {
				const set = [];
				let first = null;
				let prev = null;
				const v = versions.sort((a, b) => compare(a, b, options));
				for (const version of v) if (satisfies(version, range, options)) {
					prev = version;
					if (!first) first = version;
				} else {
					if (prev) set.push([first, prev]);
					prev = null;
					first = null;
				}
				if (first) set.push([first, null]);
				const ranges = [];
				for (const [min, max] of set) if (min === max) ranges.push(min);
				else if (!max && min === v[0]) ranges.push("*");
				else if (!max) ranges.push(`>=${min}`);
				else if (min === v[0]) ranges.push(`<=${max}`);
				else ranges.push(`${min} - ${max}`);
				const simplified = ranges.join(" || ");
				const original = typeof range.raw === "string" ? range.raw : String(range);
				return simplified.length < original.length ? simplified : range;
			};
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/subset.js
		var require_subset = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const Range = require_range();
			const Comparator = require_comparator();
			const { ANY } = Comparator;
			const satisfies = require_satisfies();
			const compare = require_compare();
			const subset = (sub, dom, options = {}) => {
				if (sub === dom) return true;
				sub = new Range(sub, options);
				dom = new Range(dom, options);
				let sawNonNull = false;
				OUTER: for (const simpleSub of sub.set) {
					for (const simpleDom of dom.set) {
						const isSub = simpleSubset(simpleSub, simpleDom, options);
						sawNonNull = sawNonNull || isSub !== null;
						if (isSub) continue OUTER;
					}
					if (sawNonNull) return false;
				}
				return true;
			};
			const minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
			const minimumVersion = [new Comparator(">=0.0.0")];
			const simpleSubset = (sub, dom, options) => {
				if (sub === dom) return true;
				if (sub.length === 1 && sub[0].semver === ANY) {
					if (dom.length === 1 && dom[0].semver === ANY) return true;
					else if (options.includePrerelease) sub = minimumVersionWithPreRelease;
					else sub = minimumVersion;
				}
				if (dom.length === 1 && dom[0].semver === ANY) {
					if (options.includePrerelease) return true;
					else dom = minimumVersion;
				}
				const eqSet = /* @__PURE__ */ new Set();
				let gt, lt;
				for (const c of sub) if (c.operator === ">" || c.operator === ">=") gt = higherGT(gt, c, options);
				else if (c.operator === "<" || c.operator === "<=") lt = lowerLT(lt, c, options);
				else eqSet.add(c.semver);
				if (eqSet.size > 1) return null;
				let gtltComp;
				if (gt && lt) {
					gtltComp = compare(gt.semver, lt.semver, options);
					if (gtltComp > 0) return null;
					else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) return null;
				}
				for (const eq of eqSet) {
					if (gt && !satisfies(eq, String(gt), options)) return null;
					if (lt && !satisfies(eq, String(lt), options)) return null;
					for (const c of dom) if (!satisfies(eq, String(c), options)) return false;
					return true;
				}
				let higher, lower;
				let hasDomLT, hasDomGT;
				let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
				let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
				if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) needDomLTPre = false;
				for (const c of dom) {
					hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
					hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
					if (gt) {
						if (needDomGTPre) {
							if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) needDomGTPre = false;
						}
						if (c.operator === ">" || c.operator === ">=") {
							higher = higherGT(gt, c, options);
							if (higher === c && higher !== gt) return false;
						} else if (gt.operator === ">=" && !c.test(gt.semver)) return false;
					}
					if (lt) {
						if (needDomLTPre) {
							if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) needDomLTPre = false;
						}
						if (c.operator === "<" || c.operator === "<=") {
							lower = lowerLT(lt, c, options);
							if (lower === c && lower !== lt) return false;
						} else if (lt.operator === "<=" && !c.test(lt.semver)) return false;
					}
					if (!c.operator && (lt || gt) && gtltComp !== 0) return false;
				}
				if (gt && hasDomLT && !lt && gtltComp !== 0) return false;
				if (lt && hasDomGT && !gt && gtltComp !== 0) return false;
				if (needDomGTPre || needDomLTPre) return false;
				return true;
			};
			const higherGT = (a, b, options) => {
				if (!a) return b;
				const comp = compare(a.semver, b.semver, options);
				return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
			};
			const lowerLT = (a, b, options) => {
				if (!a) return b;
				const comp = compare(a.semver, b.semver, options);
				return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
			};
			module.exports = subset;
		}));
		// node_modules/.pnpm/semver@7.8.6/node_modules/semver/index.js
		var require_semver = /* @__PURE__ */ __commonJSMin(((exports, module) => {
			const internalRe = require_re();
			const constants = require_constants();
			const SemVer = require_semver$1();
			const identifiers = require_identifiers();
			module.exports = {
				parse: require_parse(),
				valid: require_valid$1(),
				clean: require_clean(),
				inc: require_inc(),
				diff: require_diff(),
				major: require_major(),
				minor: require_minor(),
				patch: require_patch(),
				prerelease: require_prerelease(),
				compare: require_compare(),
				rcompare: require_rcompare(),
				compareLoose: require_compare_loose(),
				compareBuild: require_compare_build(),
				sort: require_sort(),
				rsort: require_rsort(),
				gt: require_gt(),
				lt: require_lt(),
				eq: require_eq(),
				neq: require_neq(),
				gte: require_gte(),
				lte: require_lte(),
				cmp: require_cmp(),
				coerce: require_coerce(),
				truncate: require_truncate(),
				Comparator: require_comparator(),
				Range: require_range(),
				satisfies: require_satisfies(),
				toComparators: require_to_comparators(),
				maxSatisfying: require_max_satisfying(),
				minSatisfying: require_min_satisfying(),
				minVersion: require_min_version(),
				validRange: require_valid(),
				outside: require_outside(),
				gtr: require_gtr(),
				ltr: require_ltr(),
				intersects: require_intersects(),
				simplifyRange: require_simplify(),
				subset: require_subset(),
				SemVer,
				re: internalRe.re,
				src: internalRe.src,
				tokens: internalRe.t,
				SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
				RELEASE_TYPES: constants.RELEASE_TYPES,
				compareIdentifiers: identifiers.compareIdentifiers,
				rcompareIdentifiers: identifiers.rcompareIdentifiers
			};
		}));
		// compatibility.json
		var dshPluginApi$1 = {
			"version": "0.2.1-alpha.1",
			"versions": [
				"0.2.1-alpha.1",
				"0.2.1-alpha.2",
				"0.2.1-alpha.3",
				"0.2.1-alpha.4",
				"0.2.1-alpha.5",
				"0.2.1-rc.1",
				"0.2.1-rc.2",
				"0.2.1-rc.3",
				"0.2.1-rc.4",
				"0.2.1-rc.5",
				"0.2.2-alpha.3",
				"0.2.2-rc.1",
				"0.2.2-rc.2",
				"0.2.2-rc.3",
				"0.2.2-rc.4",
				"0.2.2-rc.5",
				"0.2.3-alpha.2",
				"0.2.3-alpha.3",
				"0.3.0-alpha.1",
				"0.3.0-rc.1",
				"0.3.0-rc.2",
				"0.3.0-rc.3",
				"0.3.0-rc.4",
				"0.3.0-rc.5",
				"0.4.0-alpha.1"
			],
			"node": {
				"range": ">=24.9.0",
				"dshVersions": ["0.2.2-rc.4", "0.2.2-rc.5"]
			},
			"cordis": {
				"range": "^4.1.0",
				"dshVersions": ["0.2.2-rc.4", "0.2.2-rc.5"]
			},
			"hostRequirements": {
				"0.2.3-alpha.2": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "4.2.0-alpha.1"
				},
				"0.2.3-alpha.3": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.0-alpha.2"
				},
				"0.3.0-alpha.1": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.0-alpha.4"
				},
				"0.3.0-rc.1": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.0"
				},
				"0.3.0-rc.2": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.0"
				},
				"0.3.0-rc.3": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.1"
				},
				"0.3.0-rc.4": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.1"
				},
				"0.3.0-rc.5": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.1"
				},
				"0.4.0-alpha.1": {
					"node": "^24.22.3 || >=26.13.1",
					"cordis": "~4.2.2-alpha.3"
				}
			},
			"admission": {
				"minimum": "0.2.2-rc.1",
				"before": "0.3.0-0",
				"denied": []
			},
			"packages": [
				"@deepseek-ai/dsh-agent",
				"@deepseek-ai/dsh-atomic-write",
				"@deepseek-ai/dsh-attachment",
				"@deepseek-ai/dsh-client-ui-chat",
				"@deepseek-ai/dsh-client-ui-layout",
				"@deepseek-ai/dsh-client-ui-primitives",
				"@deepseek-ai/dsh-client-ui-tool",
				"@deepseek-ai/dsh-compaction",
				"@deepseek-ai/dsh-home-paths",
				"@deepseek-ai/dsh-host-webserver",
				"@deepseek-ai/dsh-llm",
				"@deepseek-ai/dsh-llm-pi-ai",
				"@deepseek-ai/dsh-fs",
				"@deepseek-ai/dsh-session",
				"@deepseek-ai/dsh-settings",
				"@deepseek-ai/dsh-timeout",
				"@deepseek-ai/dsh-tools",
				"@deepseek-ai/dsh-util-values",
				"@deepseek-ai/dsh-web"
			]
		};
		// src/dsh-admission.mjs
		var import_semver = /* @__PURE__ */ __toESM(require_semver(), 1);
		const prerelease = { includePrerelease: true };
		function assertVersion(value) {
			if (typeof value !== "string" || import_semver.default.valid(value) !== value) throw new Error("DSH admission policy requires an exact semantic version");
		}
		/** Construct the requirements string and classify exact installed DSH versions. */
		function createDshAdmission(verified, { minimum, before, denied }) {
			for (const value of [
				minimum,
				before,
				...verified,
				...denied
			]) assertVersion(value);
			if (!import_semver.default.lt(minimum, before)) throw new Error("DSH admission bounds must be ordered");
			const deniedVersions = [...new Set(denied)].sort(import_semver.default.compare);
			const exact = new Set(verified);
			const base = `>=${minimum} <${before}`;
			const isDenied = (version) => deniedVersions.some((value) => import_semver.default.eq(value, version));
			const clauses = verified.filter((version) => !isDenied(version) && !import_semver.default.satisfies(version, base));
			let lower = `>=${minimum}`;
			for (const deniedVersion of deniedVersions.filter((version) => import_semver.default.satisfies(version, base, prerelease))) {
				if (deniedVersion !== minimum) clauses.push(`${lower} <${deniedVersion}`);
				lower = `>${deniedVersion}`;
			}
			clauses.push(`${lower} <${before}`);
			const range = clauses.join(" || ");
			if (range.length > 512) throw new Error("DSH admission range exceeds the runtime receipt limit");
			return {
				range,
				verifiedVersions: verified.filter((version) => !isDenied(version)),
				classify(version) {
					if (typeof version !== "string" || import_semver.default.valid(version) === null) return "outside-range";
					if (isDenied(version)) return "known-bad";
					if (exact.has(version)) return "verified";
					return import_semver.default.satisfies(version, range, prerelease) ? "unverified-in-range" : "outside-range";
				}
			};
		}
		const dshPluginApi = dshPluginApi$1;
		const dshAdmission = createDshAdmission(dshPluginApi.versions, dshPluginApi.admission);
		/** Additional Node.js requirement for an exact DSH host, when declared. */
		function dshHostNodeRange(version) {
			return dshPluginApi.hostRequirements[version]?.node ?? (dshPluginApi.node.dshVersions.includes(version) ? dshPluginApi.node.range : void 0);
		}
		/** Whether the Node.js version satisfies the host-specific requirement. */
		function dshHostSupportsNode(version, nodeVersion) {
			const range = dshHostNodeRange(version);
			return range === void 0 || import_semver.default.satisfies(nodeVersion, range);
		}
		dshPluginApi.version;
		dshAdmission.verifiedVersions;
		const SUPPORTED_DSH_PLUGIN_API_RANGE = dshAdmission.range;
		const SUPPORTED_PI_AI_RANGE = "0.85.1";
		const PI_AI_PACKAGE = "@earendil-works/pi-ai";
		dshPluginApi.versions, dshPluginApi.node, dshPluginApi.cordis, dshPluginApi.hostRequirements, dshPluginApi.admission;
		function dshVersionStatus(value) {
			const admission = dshAdmission.classify(value);
			if (admission === "verified") return "compatible";
			if (admission === "outside-range") return "unverified";
			return admission;
		}
		function piAiVersionStatus(value) {
			return value.trim() === "0.85.1" ? "compatible" : "unverified";
		}
		function parseNodeVersion(value) {
			const match = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/u.exec(value.trim());
			if (match === null) return void 0;
			const major = Number(match[1]);
			const minor = Number(match[2]);
			const patch = Number(match[3]);
			if (![
				major,
				minor,
				patch
			].every(Number.isSafeInteger)) return void 0;
			return [
				major,
				minor,
				patch
			];
		}
		function nodeStatus(value) {
			if (value === void 0 || value === null || value.trim() === "") return "unknown";
			const parsed = parseNodeVersion(value);
			if (parsed === void 0) return "unknown";
			const [major, minor, patch] = parsed;
			if (major === 22) return minor > 19 || minor === 19 && patch >= 0 ? "compatible" : "incompatible";
			return major >= 24 ? "compatible" : "incompatible";
		}
		function packageEntry(supported, installed, status) {
			return {
				supported,
				installed: installed ?? null,
				status: installed === void 0 || installed === null || installed === "" ? "unknown" : status(installed)
			};
		}
		function nodeEntry(installed, dshVersion) {
			const status = nodeStatus(installed);
			return {
				supported: dshHostNodeRange(dshVersion) ?? "^22.19.0 || >=24.0.0",
				installed: installed ?? null,
				status: installed != null && status === "compatible" && !dshHostSupportsNode(dshVersion, installed) ? "incompatible" : status
			};
		}
		function aggregateStatus(entries) {
			if (entries.some((entry) => entry.status === "known-bad")) return "known-bad";
			if (entries.some((entry) => entry.status === "incompatible")) return "incompatible";
			if (entries.some((entry) => entry.status === "unknown")) return "unknown";
			if (entries.some((entry) => entry.status === "unverified")) return "unverified";
			if (entries.some((entry) => entry.status === "unverified-in-range")) return "unverified-in-range";
			return "compatible";
		}
		/** Evaluate a captured set of versions without touching the filesystem. */
		function evaluateCompatibility(input = {}) {
			const installedNode = input.nodeVersion ?? input.node ?? input.installed?.node;
			const suppliedPackages = input.packageVersions ?? input.packages ?? input.installed?.packages ?? {};
			const packages = {
				"@deepseek-ai/dsh-llm": packageEntry(SUPPORTED_DSH_PLUGIN_API_RANGE, suppliedPackages["@deepseek-ai/dsh-llm"], dshVersionStatus),
				"@deepseek-ai/dsh-llm-pi-ai": packageEntry(SUPPORTED_DSH_PLUGIN_API_RANGE, suppliedPackages["@deepseek-ai/dsh-llm-pi-ai"], dshVersionStatus),
				"@deepseek-ai/dsh-compaction": packageEntry(SUPPORTED_DSH_PLUGIN_API_RANGE, suppliedPackages["@deepseek-ai/dsh-compaction"], dshVersionStatus),
				[PI_AI_PACKAGE]: packageEntry(SUPPORTED_PI_AI_RANGE, suppliedPackages[PI_AI_PACKAGE], piAiVersionStatus)
			};
			const dshVersion = packages["@deepseek-ai/dsh-llm"].installed;
			const matchedHost = dshVersion !== null && dshVersion === packages["@deepseek-ai/dsh-llm-pi-ai"].installed && dshVersion === packages["@deepseek-ai/dsh-compaction"].installed;
			const matchedPair = matchedHost && packages["@earendil-works/pi-ai"].installed === "0.85.1";
			const node = nodeEntry(installedNode, matchedHost ? dshVersion : null);
			const status = aggregateStatus([node, ...Object.values(packages)]);
			return {
				schemaVersion: 1,
				status: (status === "compatible" || status === "unverified-in-range") && !matchedPair ? "unverified" : status,
				node,
				packages
			};
		}
		// src/runtime-identity.ts
		/** Secret-free runtime receipt shared by Host and browser; no Node imports. */
		/** Accept exact semantic versions only, never paths or arbitrary manifest text. */
		function isRuntimeMetadataVersion(value) {
			if (typeof value !== "string" || value.length > 128) return false;
			const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u.exec(value);
			if (match === null) return false;
			if (![
				match[1],
				match[2],
				match[3]
			].every((part) => Number.isSafeInteger(Number(part)))) return false;
			return match[4] === void 0 || match[4].split(".").every((part) => !/^\d+$/u.test(part) || part === "0" || !part.startsWith("0"));
		}
		/** Unknown installed metadata must never be represented as a match. */
		function openAICodexPluginVersionState(loaded, installed) {
			return installed === null ? "unknown" : loaded === installed ? "match" : "mismatch";
		}
		function record(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
		}
		function status(value) {
			return value === "compatible" || value === "unknown" || value === "unverified" || value === "incompatible" || value === "unverified-in-range" || value === "known-bad";
		}
		function entry(value, node = false) {
			const item = record(value);
			if (item === void 0 || typeof item.supported !== "string" || item.supported.length === 0 || item.supported.length > 512 || !/^[0-9A-Za-z.*+^~<>=| -]+$/u.test(item.supported) || !status(item.status)) return void 0;
			const installed = item.installed;
			if (installed !== null) {
				if (typeof installed !== "string" || !isRuntimeMetadataVersion(node && installed.startsWith("v") ? installed.slice(1) : installed)) return void 0;
			}
			if (installed === null && item.status !== "unknown") return void 0;
			return {
				supported: item.supported,
				installed,
				status: item.status
			};
		}
		/** Validate and allowlist a fresh Host response; old empty receipts remain unknown. */
		function parseOpenAICodexRuntimeReport(value) {
			const report = record(value);
			if (report?.schemaVersion !== 1) return void 0;
			const identity = record(report.identity);
			if (identity?.scope !== "host" || !isRuntimeMetadataVersion(identity.loadedPluginVersion) || identity.installedPluginVersion !== null && !isRuntimeMetadataVersion(identity.installedPluginVersion) || identity.dshMetadataSource !== "host-install-anchor" && identity.dshMetadataSource !== "unknown") return void 0;
			const installedPluginVersion = identity.installedPluginVersion;
			const pluginVersionState = openAICodexPluginVersionState(identity.loadedPluginVersion, installedPluginVersion);
			if (identity.pluginVersionState !== pluginVersionState) return void 0;
			const compatibility = record(report.compatibility);
			if (compatibility?.schemaVersion !== 1 || !status(compatibility.status)) return void 0;
			const node = entry(compatibility.node, true);
			const packages = record(compatibility.packages);
			if (node === void 0 || packages === void 0) return void 0;
			const llm = entry(packages["@deepseek-ai/dsh-llm"]);
			const adapter = entry(packages["@deepseek-ai/dsh-llm-pi-ai"]);
			const compaction = entry(packages["@deepseek-ai/dsh-compaction"]);
			const piAi = entry(packages["@earendil-works/pi-ai"]);
			if (llm === void 0 || adapter === void 0 || compaction === void 0 || piAi === void 0) return void 0;
			const computed = evaluateCompatibility({
				nodeVersion: node.installed,
				packageVersions: {
					"@deepseek-ai/dsh-llm": llm.installed,
					"@deepseek-ai/dsh-llm-pi-ai": adapter.installed,
					"@deepseek-ai/dsh-compaction": compaction.installed,
					"@earendil-works/pi-ai": piAi.installed
				}
			});
			if ([
				[node, computed.node],
				[llm, computed.packages["@deepseek-ai/dsh-llm"]],
				[adapter, computed.packages["@deepseek-ai/dsh-llm-pi-ai"]],
				[compaction, computed.packages["@deepseek-ai/dsh-compaction"]],
				[piAi, computed.packages["@earendil-works/pi-ai"]]
			].some(([item, canonical]) => item.status !== canonical.status || item.supported !== canonical.supported)) return void 0;
			if (identity.dshMetadataSource === "unknown" && [
				llm,
				adapter,
				compaction
			].some((item) => item.installed !== null)) return void 0;
			const currentDshVersion = report.currentDshVersion;
			if (currentDshVersion !== void 0 && (!isRuntimeMetadataVersion(currentDshVersion) || identity.dshMetadataSource !== "host-install-anchor" || [
				llm,
				adapter,
				compaction
			].some((item) => item.installed !== currentDshVersion))) return void 0;
			const computedStatus = (computed.status === "compatible" || computed.status === "unverified-in-range") && currentDshVersion === void 0 ? "unverified" : computed.status;
			if (compatibility.status !== computedStatus) return void 0;
			return {
				schemaVersion: 1,
				identity: {
					scope: "host",
					loadedPluginVersion: identity.loadedPluginVersion,
					installedPluginVersion,
					pluginVersionState,
					dshMetadataSource: identity.dshMetadataSource
				},
				...currentDshVersion === void 0 ? {} : { currentDshVersion },
				compatibility: {
					schemaVersion: 1,
					status: computedStatus,
					node: computed.node,
					packages: {
						"@deepseek-ai/dsh-llm": computed.packages["@deepseek-ai/dsh-llm"],
						"@deepseek-ai/dsh-llm-pi-ai": computed.packages["@deepseek-ai/dsh-llm-pi-ai"],
						"@deepseek-ai/dsh-compaction": computed.packages["@deepseek-ai/dsh-compaction"],
						"@earendil-works/pi-ai": computed.packages["@earendil-works/pi-ai"]
					}
				}
			};
		}
		// src/client/runtime-identity-client.ts
		/** Fresh, memory-only runtime evidence. Registry update caches are not runtime proof. */
		/** Compare version declarations only; equality does not establish artifact byte identity. */
		function comparePluginVersions(clientVersion, report) {
			const { identity } = report;
			if (clientVersion !== identity.loadedPluginVersion || identity.pluginVersionState === "mismatch") return "mismatch";
			if (identity.installedPluginVersion === null || identity.pluginVersionState === "unknown") return "unknown";
			return "match";
		}
		/** An unavailable/old/malformed endpoint is unknown, never a successful upgrade receipt. */
		async function readRuntimeIdentity(clientVersion, signal) {
			const unavailable = {
				status: "unavailable",
				clientVersion,
				pluginVersionState: "unknown"
			};
			try {
				const { response, value } = await requestJson(OPENAI_CODEX_RUNTIME_PATH, {
					method: "GET",
					credentials: "same-origin",
					cache: "no-store",
					signal
				});
				if (!response.ok || signal.aborted) return unavailable;
				const report = parseOpenAICodexRuntimeReport(value);
				if (report === void 0) return unavailable;
				return {
					status: "available",
					clientVersion,
					report,
					pluginVersionState: comparePluginVersions(clientVersion, report),
					observedAt: Date.now()
				};
			} catch {
				return unavailable;
			}
		}
		/** User-viewable JSON contains only the allowlisted DTO plus the browser's own declaration. */
		function runtimeIdentityReceipt(snapshot) {
			return {
				schemaVersion: 1,
				observation: snapshot.status === "available" ? "same-origin-host-response" : "host-not-observed",
				client: { loadedPluginVersion: snapshot.clientVersion },
				pluginVersionState: snapshot.pluginVersionState,
				...snapshot.observedAt === void 0 ? {} : { browserObservedAt: new Date(snapshot.observedAt).toISOString() },
				...snapshot.status === "available" && snapshot.report !== void 0 ? { host: snapshot.report } : {},
				limitations: ["version-declarations-not-artifact-hashes", "not-desktop-shell-or-provider-acceptance"]
			};
		}
		// src/client/OpenAICodexRuntimeIdentity.tsx
		/** Small read-only identity receipt; no account request, updater, polling or profile mutation. */
		const sectionStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 9,
			padding: "13px 15px",
			minWidth: 0,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 12,
			color: "var(--dsw-alias-label-primary)",
			background: "var(--dsw-alias-bg-module-platform)"
		};
		const textStyle = {
			margin: 0,
			fontSize: 13,
			lineHeight: "20px",
			color: "var(--dsw-alias-label-secondary)",
			overflowWrap: "anywhere"
		};
		const rowStyle$1 = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 9
		};
		const buttonStyle$3 = {
			padding: "5px 11px",
			minHeight: 32,
			borderRadius: 7,
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 12,
			cursor: "pointer"
		};
		const receiptStyle = {
			...textStyle,
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere",
			maxHeight: 260,
			overflow: "auto",
			padding: 9,
			background: "var(--dsw-alias-bg-layer-2)",
			borderRadius: 7
		};
		function checkingSnapshot() {
			return {
				status: "checking",
				clientVersion: CODEX_CONNECT_VERSION,
				pluginVersionState: "unknown"
			};
		}
		/** Mount/recheck performs one bounded same-origin read. Effect cleanup invalidates late responses. */
		function OpenAICodexRuntimeIdentity({ t }) {
			const [snapshot, setSnapshot] = (0, react.useState)(checkingSnapshot);
			const [attempt, setAttempt] = (0, react.useState)(0);
			const id = (0, react.useId)();
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				setSnapshot(checkingSnapshot());
				readRuntimeIdentity(CODEX_CONNECT_VERSION, controller.signal).then((next) => {
					if (!controller.signal.aborted) setSnapshot(next);
				});
				return () => {
					controller.abort();
				};
			}, [attempt]);
			const report = snapshot.report;
			const unknown = t("runtimeUnknownValue");
			const compatibility = report?.compatibility.status;
			const pairingKey = compatibility === "compatible" ? "runtimeDshVerified" : compatibility === "unverified-in-range" ? "runtimeDshInRange" : compatibility === "known-bad" ? "runtimeDshKnownBad" : void 0;
			const stateKey = snapshot.status === "checking" ? "runtimeChecking" : snapshot.status === "unavailable" ? "runtimeUnavailable" : snapshot.pluginVersionState === "match" ? "runtimeVersionsMatch" : snapshot.pluginVersionState === "mismatch" ? "runtimeVersionsMismatch" : "runtimeVersionsUnknown";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: sectionStyle,
				"aria-labelledby": id,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: rowStyle$1,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							id,
							style: {
								margin: 0,
								fontSize: 14,
								lineHeight: "20px"
							},
							children: t("runtimeHeading")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$3,
							disabled: snapshot.status === "checking",
							onClick: () => {
								setSnapshot(checkingSnapshot());
								setAttempt((value) => value + 1);
							},
							children: t("runtimeRecheck")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: textStyle,
						role: "status",
						"data-runtime-version-state": snapshot.pluginVersionState,
						children: t(stateKey)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
						style: {
							display: "grid",
							gridTemplateColumns: "minmax(100px, 1fr) minmax(0, 1fr)",
							gap: "5px 12px",
							margin: 0,
							...textStyle
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("runtimeClientVersion") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { margin: 0 },
								children: snapshot.clientVersion
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("runtimeHostVersion") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { margin: 0 },
								children: report?.identity.loadedPluginVersion ?? unknown
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("runtimeInstalledVersion") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { margin: 0 },
								children: report?.identity.installedPluginVersion ?? unknown
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("runtimeDshVersion") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { margin: 0 },
								children: report?.currentDshVersion ?? unknown
							}),
							pairingKey === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("runtimeDshCompatibility") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { margin: 0 },
								children: t(pairingKey)
							})] })
						]
					}),
					snapshot.pluginVersionState !== "mismatch" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: textStyle,
						children: t("runtimeMismatchHelp")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: textStyle,
						children: t("runtimeEvidenceBoundary")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
							style: {
								...textStyle,
								cursor: "pointer"
							},
							children: t("runtimeReceipt")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: textStyle,
							children: t("runtimePrivacy")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							style: receiptStyle,
							children: JSON.stringify(runtimeIdentityReceipt(snapshot), null, 2)
						})
					] })
				]
			});
		}
		// src/client/OpenAICodexSettings.tsx
		/** Plugin-owned OpenAI Codex account controls used inside Plugin configuration. */
		const pageStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 18,
			maxWidth: 720
		};
		const titleStyle = {
			margin: 0,
			fontSize: 20,
			lineHeight: "28px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const bodyStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "22px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const cardStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 14,
			padding: "18px 20px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 12,
			background: "var(--dsw-alias-bg-module-platform)"
		};
		const embeddedPageStyle = {
			...pageStyle,
			gap: 0,
			maxWidth: "none"
		};
		const embeddedCardStyle = {
			...cardStyle,
			padding: 0,
			border: 0,
			borderRadius: 0,
			background: "transparent"
		};
		const rowStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 12
		};
		const statusStyle = {
			display: "flex",
			alignItems: "center",
			gap: 9,
			fontSize: 15,
			fontWeight: 500,
			color: "var(--dsw-alias-label-primary)"
		};
		const buttonStyle$2 = {
			boxSizing: "border-box",
			minHeight: 34,
			padding: "6px 14px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 18,
			background: "var(--dsw-alias-bg-layer-1)",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			fontSize: 14,
			cursor: "pointer"
		};
		const primaryButtonStyle = {
			...buttonStyle$2,
			borderColor: "var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-button-primary-fill)",
			color: "var(--dsw-alias-label-primary-foreground)"
		};
		const errorStyle$1 = {
			...bodyStyle,
			color: "var(--dsw-alias-state-error-primary)"
		};
		const quotaListStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 18,
			paddingTop: 2
		};
		const quotaGroupStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 10
		};
		const quotaTitleStyle = {
			margin: 0,
			fontSize: 14,
			lineHeight: "20px",
			fontWeight: 600,
			color: "var(--dsw-alias-label-primary)"
		};
		const quotaLabelStyle = {
			display: "flex",
			justifyContent: "space-between",
			gap: 12,
			fontSize: 13,
			lineHeight: "20px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const progressTrackStyle = {
			height: 8,
			overflow: "hidden",
			borderRadius: 999,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.08))"
		};
		const commandStyle = {
			margin: 0,
			padding: "10px 12px",
			overflowX: "auto",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))",
			color: "var(--dsw-alias-label-primary)",
			fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
			fontSize: 13,
			lineHeight: "20px",
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere"
		};
		const accountPanelStyle = {
			overflow: "hidden",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10
		};
		const accountRowStyle = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			flexWrap: "wrap",
			gap: 12,
			padding: "12px 14px",
			borderTop: "1px solid var(--dsw-alias-border-l2)"
		};
		const accountIdentityStyle = {
			minWidth: 0,
			display: "flex",
			flexDirection: "column",
			gap: 2
		};
		const accountBadgeStyle = {
			display: "inline-flex",
			marginLeft: 7,
			padding: "1px 7px",
			borderRadius: 999,
			background: "var(--dsw-alias-state-success-secondary, rgba(34, 160, 107, 0.12))",
			color: "var(--dsw-alias-state-success-primary, #087a41)",
			fontSize: 11,
			lineHeight: "18px",
			fontWeight: 600
		};
		const dangerButtonStyle = {
			...buttonStyle$2,
			color: "var(--dsw-alias-state-error-primary, #d92d20)"
		};
		const moduleTabsStyle = {
			display: "grid",
			gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
			gap: 8,
			paddingTop: 2
		};
		const moduleTabStyle = {
			...buttonStyle$2,
			minWidth: 0,
			minHeight: 54,
			borderRadius: 10,
			display: "flex",
			flexDirection: "column",
			alignItems: "flex-start",
			justifyContent: "center",
			gap: 2,
			overflowWrap: "anywhere"
		};
		const activeModuleTabStyle = {
			...moduleTabStyle,
			border: "1px solid var(--dsw-alias-button-primary-fill)",
			background: "var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1))"
		};
		const moduleSummaryStyle = {
			fontSize: 11,
			lineHeight: "16px",
			fontWeight: 400,
			color: "var(--dsw-alias-label-secondary)"
		};
		const SETTINGS_MODULES = [
			"account",
			"models",
			"network",
			"capabilities"
		];
		const UNAVAILABLE_CONFIG_SNAPSHOT = {
			status: "unavailable",
			value: void 0,
			base: void 0,
			user: void 0,
			revision: void 0,
			writable: false,
			mode: "memory"
		};
		function progressFillStyle(percent) {
			return {
				width: `${Math.max(0, Math.min(100, percent))}%`,
				height: "100%",
				borderRadius: "inherit",
				background: "var(--dsw-alias-brand-primary, #1677ff)"
			};
		}
		function windowLabel(seconds, t) {
			if (seconds === 18e3) return t("fiveHourLimit");
			if (seconds === 604800) return t("weeklyLimit");
			const hours = seconds / 3600;
			return Number.isInteger(hours) ? t("hourLimit", { count: hours }) : t("usageWindow");
		}
		function formatPercent$1(percent) {
			return new Intl.NumberFormat(void 0, { maximumFractionDigits: 1 }).format(percent);
		}
		/** Format a server-declared Unix-second reset in the user's local timezone. */
		function formatOpenAICodexResetAt(resetAt) {
			if (resetAt === void 0 || !Number.isSafeInteger(resetAt) || resetAt <= 0) return void 0;
			const date = /* @__PURE__ */ new Date(resetAt * 1e3);
			if (!Number.isFinite(date.getTime())) return void 0;
			return new Intl.DateTimeFormat(void 0, {
				dateStyle: "medium",
				timeStyle: "short"
			}).format(date);
		}
		function QuotaBar({ label, percent, detail, t }) {
			const display = formatPercent$1(percent);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: quotaGroupStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: quotaLabelStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("percentRemaining", { percent: display }) })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: progressTrackStyle,
						role: "progressbar",
						"aria-label": label,
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": percent,
						"aria-valuetext": t("percentRemaining", { percent: display }),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: progressFillStyle(percent) })
					}),
					detail === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle,
						children: detail
					})
				]
			});
		}
		/** Quota rows shared by Models and Plugin settings. */
		function UsageLimits({ usage, quotaError, t, heading = true }) {
			const hasData = usage.rateLimits.length > 0 || usage.credits !== void 0 || usage.individualLimit !== void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: quotaListStyle,
				children: [
					heading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						style: quotaTitleStyle,
						children: t("usageLimits")
					}) : null,
					usage.rateLimits.map((limit) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: quotaGroupStyle,
						children: limit.windows.map((window) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaBar, {
							label: `${limit.name ?? limit.id} · ${windowLabel(window.windowSeconds, t)}`,
							percent: window.remainingPercent,
							detail: t("resetAt", { time: formatOpenAICodexResetAt(window.resetAt) ?? t("resetUnavailable") }),
							t
						}, window.windowSeconds))
					}, limit.id)),
					usage.individualLimit === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuotaBar, {
						label: t("monthlyLimit"),
						percent: usage.individualLimit.remainingPercent,
						detail: t("exactRemaining", {
							remaining: usage.individualLimit.remaining,
							limit: usage.individualLimit.limit
						}),
						t
					}),
					usage.credits === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: quotaLabelStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("credits") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: usage.credits.unlimited ? t("unlimited") : usage.credits.balance === void 0 ? t("available") : usage.credits.balance })]
					}),
					!hasData && quotaError === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle,
						children: t("quotaUnavailable")
					}) : null,
					quotaError === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: errorStyle$1,
						children: t("quotaUnavailable")
					})
				]
			});
		}
		/** Account indicator colors shared by the compact row and expanded controls. */
		function dotStyle(status) {
			return {
				width: 9,
				height: 9,
				borderRadius: "50%",
				flex: "0 0 auto",
				background: status === "signed-in" ? "var(--dsw-alias-state-success-primary, #22a06b)" : status === "error" || status === "reauth-required" || status === "remote-web-origin-not-trusted" ? "var(--dsw-alias-state-error-primary, #d92d20)" : status === "signing-in" || status === "loading" ? "var(--dsw-alias-brand-primary, #1677ff)" : "var(--dsw-alias-label-dimmed, #9aa0a6)"
			};
		}
		/** Non-sensitive account state label for either settings presentation. */
		function accountStatusLabel(status, t) {
			if (status === "remote-web-origin-not-trusted" && isOfficialDesktopShell()) return t("desktopOriginTitle");
			return t({
				"signed-in": "signedIn",
				loading: "loadingAccount",
				"signing-in": "signingIn",
				"reauth-required": "reauthRequired",
				"remote-web-origin-not-trusted": "remoteOriginTitle",
				error: "requestFailed",
				"signed-out": "signedOut"
			}[status]);
		}
		/** Shared OAuth actions; Models uses shorter, task-oriented labels. */
		function AccountActions({ t, store, snapshot, compact = false }) {
			const { status, busy, operation } = snapshot;
			if (status.status === "loading" || status.status === "remote-web-origin-not-trusted") return null;
			if (operation.kind === "starting-authorization" || operation.kind === "waiting-authorization" || operation.kind === "cancelling-authorization" || status.status === "signing-in") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: rowStyle,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: buttonStyle$2,
					disabled: busy,
					onClick: () => {
						store.signIn();
					},
					children: busy ? t("working") : t(compact ? "continueAuthorization" : "reopenAuthorization")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					style: buttonStyle$2,
					disabled: busy,
					onClick: () => {
						store.cancel();
					},
					children: t("cancelSignIn")
				})]
			});
			if (status.status === "signed-in") return null;
			const action = status.status === "error" || status.status === "reauth-required" ? t(compact ? "reauthorize" : "loginAgain") : t(compact ? "authorize" : "login");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: primaryButtonStyle,
				disabled: busy,
				onClick: () => {
					store.signIn();
				},
				children: busy ? t("working") : action
			});
		}
		/** Saved-account summary and explicit account-management actions. */
		function AccountManager({ t, store, snapshot, quotaExpanded, quotaControlsId, onToggleQuota, compact = false }) {
			const accountsPanelId = (0, react.useId)();
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [removeKey, setRemoveKey] = (0, react.useState)();
			const { accounts, busy, operation, status } = snapshot;
			const active = accounts.find((account) => account.active);
			const removeAccount = accounts.find((account) => account.accountKey === removeKey);
			const replacement = removeAccount?.active === true ? accounts.find((account) => account.accountKey !== removeAccount.accountKey) : void 0;
			const authorizing = operation.kind === "starting-authorization" || operation.kind === "waiting-authorization" || operation.kind === "cancelling-authorization" || status.status === "signing-in";
			(0, react.useEffect)(() => {
				if (removeKey !== void 0 && !accounts.some((account) => account.accountKey === removeKey)) setRemoveKey(void 0);
			}, [accounts, removeKey]);
			if (accounts.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountActions, {
				t,
				store,
				snapshot,
				compact
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: rowStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								minWidth: 0,
								gap: 10
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								style: {
									width: 38,
									height: 38,
									borderRadius: "50%",
									display: "grid",
									placeItems: "center",
									flex: "0 0 auto",
									background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.06))",
									fontWeight: 600
								},
								children: (active?.displayName.trim()[0] ?? "C").toUpperCase()
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: accountIdentityStyle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									style: {
										overflow: "hidden",
										textOverflow: "ellipsis"
									},
									children: active?.displayName ?? t("accountHeading")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: bodyStyle,
									children: active?.maskedEmail === void 0 ? t("currentAccountDetail") : `${active.maskedEmail} · ${t("currentAccountDetail")}`
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								flexWrap: "wrap",
								gap: 8
							},
							children: [
								status.status === "reauth-required" && !authorizing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: primaryButtonStyle,
									disabled: busy,
									onClick: () => {
										store.signIn();
									},
									children: t("reauthorize")
								}) : null,
								authorizing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountActions, {
									t,
									store,
									snapshot,
									compact: true
								}) : null,
								onToggleQuota === void 0 || status.status !== "signed-in" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle$2,
									"aria-expanded": quotaExpanded,
									"aria-controls": quotaControlsId,
									onClick: onToggleQuota,
									children: t(quotaExpanded === true ? "hideQuota" : "viewQuota")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle$2,
									"aria-expanded": expanded,
									"aria-controls": accountsPanelId,
									onClick: () => {
										setExpanded(!expanded);
									},
									children: t(expanded ? "hideAccounts" : "manageAccounts")
								})
							]
						})]
					}),
					authorizing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle,
						children: t("addingAccountKeepsCurrent")
					}) : null,
					expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						id: accountsPanelId,
						style: accountPanelStyle,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...rowStyle,
									padding: "10px 14px",
									background: "var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04))"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
									t("savedAccounts"),
									" · ",
									accounts.length
								] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: primaryButtonStyle,
									disabled: busy || authorizing,
									onClick: () => {
										store.signIn();
									},
									children: operation.kind === "starting-authorization" ? t("working") : t("addAccount")
								})]
							}),
							accounts.map((account) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: accountRowStyle,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: accountIdentityStyle,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [account.displayName, account.active ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: accountBadgeStyle,
										children: t("currentAccount")
									}) : null] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: bodyStyle,
										children: account.maskedEmail === void 0 ? t(account.active ? "currentAccountDetail" : "savedAccountDetail") : `${account.maskedEmail} · ${t(account.active ? "currentAccountDetail" : "savedAccountDetail")}`
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: {
										display: "flex",
										flexWrap: "wrap",
										gap: 8
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: buttonStyle$2,
										disabled: busy || account.active,
										onClick: () => {
											store.activate(account.accountKey);
										},
										children: operation.kind === "activating" && operation.accountKey === account.accountKey ? t("working") : t(account.active ? "usingAccount" : "useAccount")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										style: dangerButtonStyle,
										disabled: busy,
										onClick: () => {
											setRemoveKey(account.accountKey);
										},
										children: t("removeAccount")
									})]
								})]
							}, account.accountKey)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...rowStyle,
									padding: "10px 14px",
									borderTop: "1px solid var(--dsw-alias-border-l2)"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: bodyStyle,
									children: t("activeAccountHelp")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: dangerButtonStyle,
									disabled: busy,
									onClick: () => {
										store.signOut();
									},
									children: operation.kind === "signing-out" ? t("working") : t("signOutAll")
								})]
							})
						]
					}) : null,
					removeAccount === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						role: "region",
						"aria-live": "polite",
						"aria-label": t("removeAccountTitle", { name: removeAccount.displayName }),
						style: {
							padding: 14,
							border: "1px solid var(--dsw-alias-state-error-primary, #d92d20)",
							borderRadius: 10
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("removeAccountTitle", { name: removeAccount.displayName }) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: {
									...bodyStyle,
									marginTop: 5
								},
								children: accounts.length === 1 ? t("removeLastAccountCopy") : replacement === void 0 ? t("removeAccountCopy") : t("removeActiveAccountCopy", { name: replacement.displayName })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									...rowStyle,
									justifyContent: "flex-end"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle$2,
									onClick: () => {
										setRemoveKey(void 0);
									},
									children: t("cancel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: dangerButtonStyle,
									disabled: busy,
									onClick: () => {
										store.remove(removeAccount.accountKey, replacement?.accountKey);
									},
									children: operation.kind === "removing" ? t("working") : t("confirmRemove")
								})]
							})
						]
					})
				]
			});
		}
		/** Mounted only for an idle pending authorization; disclosure and secrets stay local. */
		function ManualCallbackForm({ t, store }) {
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [callbackUrl, setCallbackUrl] = (0, react.useState)("");
			const id = (0, react.useId)();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: buttonStyle$2,
				"aria-expanded": expanded,
				"aria-controls": id,
				onClick: () => {
					setCallbackUrl("");
					setExpanded(!expanded);
				},
				children: t("manualCallbackToggle")
			}), expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				id,
				autoComplete: "off",
				style: {
					display: "flex",
					flexDirection: "column",
					flexBasis: "100%",
					minWidth: 0,
					gap: 10
				},
				onSubmit: (event) => {
					event.preventDefault();
					if (!callbackUrl.trim() || store.getSnapshot().busy) return;
					store.submitCallback(callbackUrl);
					setCallbackUrl("");
					setExpanded(false);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						id: `${id}-help`,
						style: bodyStyle,
						children: t("manualCallbackHelp")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: bodyStyle,
						children: t("manualCallbackPrivacy")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						htmlFor: `${id}-input`,
						style: bodyStyle,
						children: t("manualCallbackLabel")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id: `${id}-input`,
						type: "text",
						value: callbackUrl,
						autoComplete: "off",
						spellCheck: false,
						autoCapitalize: "none",
						"aria-describedby": `${id}-help`,
						style: {
							...buttonStyle$2,
							width: "100%",
							borderRadius: 8,
							cursor: "text"
						},
						onChange: (event) => {
							setCallbackUrl(event.target.value);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: rowStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							style: primaryButtonStyle,
							disabled: !callbackUrl.trim(),
							children: t("manualCallbackSubmit")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$2,
							onClick: () => {
								setCallbackUrl("");
								setExpanded(false);
							},
							children: t("cancel")
						})]
					})
				]
			}) : null] });
		}
		/** Recovery links, errors and trusted-origin guidance in either account entry. */
		function AccountFeedback({ t, snapshot, store }) {
			const { status, loginUrl, operationError } = snapshot;
			const [copied, setCopied] = (0, react.useState)(false);
			const [copyFailed, setCopyFailed] = (0, react.useState)(false);
			const desktop = isOfficialDesktopShell();
			const trustedOriginCommand = desktop ? void 0 : `dsh plugin --profile web exec dsh-codex-connect trust-origin ${window.location.origin}`;
			const copyTrustedOriginCommand = async () => {
				if (trustedOriginCommand === void 0) return;
				setCopyFailed(false);
				try {
					if (navigator.clipboard?.writeText === void 0) throw new Error("clipboard unavailable");
					await navigator.clipboard.writeText(trustedOriginCommand);
					setCopied(true);
				} catch {
					setCopyFailed(true);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				loginUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: bodyStyle,
					children: t("authorizationHelp")
				}),
				loginUrl !== void 0 || snapshot.operation.kind === "waiting-authorization" && !snapshot.busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						alignItems: "center",
						gap: 12
					},
					children: [loginUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						href: loginUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						style: {
							...primaryButtonStyle,
							display: "inline-flex",
							alignItems: "center",
							textDecoration: "none"
						},
						children: t("openLoginInBrowser")
					}), snapshot.operation.kind === "waiting-authorization" && !snapshot.busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ManualCallbackForm, {
						t,
						store
					}, snapshot.authorizationRevision ?? 0) : null]
				}) : null,
				snapshot.callbackFeedback === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					role: "status",
					style: snapshot.callbackFeedback === "callbackAccepted" || snapshot.callbackFeedback === "callbackUnconfirmed" ? bodyStyle : errorStyle$1,
					children: t(snapshot.callbackFeedback)
				}),
				status.status === "error" || status.status === "reauth-required" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: errorStyle$1,
					children: status.message
				}) : null,
				operationError === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: errorStyle$1,
					children: operationError
				}),
				status.status === "remote-web-origin-not-trusted" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: errorStyle$1,
							children: t(desktop ? "desktopOriginDescription" : "remoteOriginDescription")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: bodyStyle,
							children: t(desktop ? "desktopOriginDiagnosticsHelp" : "remoteOriginCommandHelp")
						}),
						trustedOriginCommand === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
							style: commandStyle,
							children: trustedOriginCommand
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: rowStyle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle$2,
								onClick: () => {
									copyTrustedOriginCommand();
								},
								children: copied ? t("remoteOriginCopied") : t("remoteOriginCopy")
							}), copyFailed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: errorStyle$1,
								children: t("remoteOriginCopyFailed")
							}) : null]
						})] })
					]
				}) : null
			] });
		}
		/** OpenAI Codex account status and OAuth actions. */
		function OpenAICodexSettings({ t, configScope, updater, account, embedded = false, accountOnly = false }) {
			if (t === void 0) throw new Error("OpenAI Codex settings requires its translation function");
			const [localAccount] = (0, react.useState)(() => new OpenAICodexAccountStore());
			const store = account ?? localAccount;
			const snapshot = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			const subscribeConfig = (0, react.useCallback)((listener) => configScope?.subscribe(listener) ?? (() => void 0), [configScope]);
			const getConfigSnapshot = (0, react.useCallback)(() => configScope?.getSnapshot() ?? UNAVAILABLE_CONFIG_SNAPSHOT, [configScope]);
			const configSnapshot = (0, react.useSyncExternalStore)(subscribeConfig, getConfigSnapshot, getConfigSnapshot);
			const { status } = snapshot;
			const titleId = (0, react.useId)();
			const [activeModule, setActiveModule] = (0, react.useState)("account");
			const panelIdPrefix = `${titleId}-module`;
			const label = accountStatusLabel(status.status, t);
			const moduleSummary = (module) => {
				if (module === "account") return t("accountModuleSummary", { status: label });
				const config = configSnapshot.value;
				if (module === "models") return config?.models === void 0 ? t("modelsModuleDefault") : t("modelsModuleSelected", { count: config.models.length });
				if (module === "network") return t(config?.enableProxy === true ? "networkModuleProxy" : "networkModuleDirect");
				return t("capabilitiesModuleEnabled", { count: config === void 0 ? 0 : [
					config.enableSearch,
					(config.newSessionSpeedMode ?? (config.enableNewSessionFastMode ? "fast" : "standard")) !== "standard",
					(config.newSubagentSpeedMode ?? (config.enableNewSubagentFastMode ? "fast" : "standard")) !== "standard",
					config.enableDaybreakBlue,
					config.enableNativeCompaction,
					config.enableMediaTools,
					config.enableImageTool,
					config.enableImageGeneration,
					config.enableAutoReview
				].filter(Boolean).length });
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: embedded ? embeddedPageStyle : pageStyle,
				...embedded ? { "aria-label": t("title") } : { "aria-labelledby": titleId },
				children: [embedded ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					id: titleId,
					style: titleStyle,
					children: t("title")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: {
						...bodyStyle,
						marginTop: 6
					},
					children: t("intro")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: embedded ? embeddedCardStyle : cardStyle,
					children: [
						accountOnly || updater === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexUpdateSettings, {
							t,
							updater
						}),
						accountOnly ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexRuntimeIdentity, { t }),
						accountOnly ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: moduleTabsStyle,
							role: "tablist",
							"aria-label": t("settingsModules"),
							children: SETTINGS_MODULES.map((module, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								id: `${panelIdPrefix}-${module}-tab`,
								type: "button",
								role: "tab",
								"aria-label": t(`${module}Module`),
								"aria-selected": activeModule === module,
								"aria-controls": `${panelIdPrefix}-${module}`,
								tabIndex: activeModule === module ? 0 : -1,
								style: activeModule === module ? activeModuleTabStyle : moduleTabStyle,
								onClick: () => {
									setActiveModule(module);
								},
								onKeyDown: (event) => {
									if (![
										"ArrowLeft",
										"ArrowRight",
										"Home",
										"End"
									].includes(event.key)) return;
									event.preventDefault();
									const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? SETTINGS_MODULES.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + SETTINGS_MODULES.length) % SETTINGS_MODULES.length;
									const next = SETTINGS_MODULES[nextIndex];
									setActiveModule(next);
									document.getElementById(`${panelIdPrefix}-${next}-tab`)?.focus();
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(`${module}Module`) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									style: moduleSummaryStyle,
									children: moduleSummary(module)
								})]
							}, module))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							id: `${panelIdPrefix}-account`,
							role: accountOnly ? void 0 : "tabpanel",
							"aria-labelledby": accountOnly ? void 0 : `${panelIdPrefix}-account-tab`,
							hidden: !accountOnly && activeModule !== "account",
							style: {
								display: accountOnly || activeModule === "account" ? "flex" : "none",
								flexDirection: "column",
								gap: 14
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									style: quotaTitleStyle,
									children: t("accountHeading")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: rowStyle,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: statusStyle,
										role: "status",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											style: dotStyle(status.status)
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label })]
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountManager, {
									t,
									store,
									snapshot
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountFeedback, {
									t,
									snapshot,
									store
								}),
								status.status === "signed-in" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UsageLimits, {
									usage: status.usage,
									...status.quotaError === void 0 ? {} : { quotaError: status.quotaError },
									t
								}) : null,
								accountOnly ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									style: bodyStyle,
									children: t("modelsAccountHelp")
								}) : null
							]
						}),
						accountOnly ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexConfiguration, {
							t,
							activeModule,
							panelIdPrefix,
							...configScope === void 0 ? {} : { scope: configScope }
						})
					]
				})]
			});
		}
		// src/client/OpenAICodexPluginCard.tsx
		/** OpenAI Codex settings page contributed to the Harness Settings panel. */
		/** Render the complete Codex Connect settings page. */
		function OpenAICodexPluginCard({ t, configScope, updater, account, embedded }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexSettings, {
				t,
				configScope,
				...updater === void 0 ? {} : { updater },
				...account === void 0 ? {} : { account },
				embedded
			});
		}
		// src/client/OpenAICodexQuotaIndicator.tsx
		/** Compact server-driven Codex quota indicator for the Composer tool row. */
		const WEEK_SECONDS = 604800;
		const FIVE_HOUR_SECONDS = 18e3;
		const USAGE_POLL_INTERVAL_MS = 6e4;
		const CODEX_PROVIDER$1 = "openai-codex";
		const SPARK_MODEL = "gpt-5.3-codex-spark";
		const SPARK_QUOTA_ID = "codex_bengalfox";
		function isRecord(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		function isWindow(value) {
			if (!isRecord(value)) return false;
			const remainingPercent = value["remainingPercent"];
			const windowSeconds = value["windowSeconds"];
			const resetAt = value["resetAt"];
			return typeof remainingPercent === "number" && Number.isFinite(remainingPercent) && remainingPercent >= 0 && remainingPercent <= 100 && typeof windowSeconds === "number" && Number.isSafeInteger(windowSeconds) && windowSeconds > 0 && (resetAt === void 0 || typeof resetAt === "number" && Number.isSafeInteger(resetAt) && resetAt > 0 && Number.isFinite((/* @__PURE__ */ new Date(resetAt * 1e3)).getTime()));
		}
		function usageFromStatus(value) {
			if (!isRecord(value) || value["status"] !== "signed-in" || typeof value["quotaError"] === "string") return void 0;
			const usage = value["usage"];
			if (!isRecord(usage) || !Array.isArray(usage["rateLimits"])) return void 0;
			const rateLimits = usage["rateLimits"];
			for (const limit of rateLimits) {
				if (!isRecord(limit) || typeof limit["id"] !== "string" || !Array.isArray(limit["windows"])) return void 0;
				if (!limit["windows"].every(isWindow)) return void 0;
			}
			return usage;
		}
		function quotaOf(usage, model, windowSeconds) {
			const quotaId = model === SPARK_MODEL ? SPARK_QUOTA_ID : "codex";
			return usage.rateLimits.find((limit) => limit.id === quotaId)?.windows.find((window) => window.windowSeconds === windowSeconds);
		}
		function isGptModel(state) {
			const current = state.current;
			return (state.status === "ready" || state.status === "selecting") && current?.provider === CODEX_PROVIDER$1 && typeof current.model === "string" && current.model.toLowerCase().startsWith("gpt-");
		}
		function formatPercent(percent) {
			return new Intl.NumberFormat(void 0, { maximumFractionDigits: 1 }).format(percent);
		}
		const QUOTA_PROGRESS_WIDTH_PX = 48;
		const QUOTA_PROGRESS_TRACK_HEIGHT_PX = 6;
		function boundedQuotaPercent(remainingPercent) {
			return Math.min(100, Math.max(0, remainingPercent));
		}
		function quotaProgressColor(remainingPercent) {
			const bounded = boundedQuotaPercent(remainingPercent);
			if (bounded >= 60) return {
				name: "green",
				value: "var(--dsw-alias-state-success-primary, #22c55e)"
			};
			if (bounded >= 40) return {
				name: "yellow",
				value: "var(--dsw-alias-state-warn-primary, #eab308)"
			};
			if (bounded >= 20) return {
				name: "orange",
				value: "#f97316"
			};
			return {
				name: "red",
				value: "var(--dsw-alias-state-error-primary, #ef4444)"
			};
		}
		function subscribeDirectory(directory, listener) {
			return directory.subscribe(listener);
		}
		/** Render the recognized quota windows returned for the current model bucket. */
		function OpenAICodexQuotaIndicator({ directory, t }) {
			const directoryState = (0, react.useSyncExternalStore)((listener) => subscribeDirectory(directory, listener), () => directory.getSnapshot(), () => directory.getSnapshot());
			const eligible = isGptModel(directoryState);
			const [request, setRequest] = (0, react.useState)({ status: "loading" });
			const [isHovered, setIsHovered] = (0, react.useState)(false);
			const [isFocused, setIsFocused] = (0, react.useState)(false);
			const tooltipId = (0, react.useId)();
			(0, react.useEffect)(() => {
				if (!eligible) {
					setRequest({ status: "hidden" });
					return;
				}
				const controller = new AbortController();
				let inFlight = false;
				let disposed = false;
				let failures = 0;
				let nextAt = 0;
				let timer;
				const schedule = () => {
					window.clearTimeout(timer);
					timer = void 0;
					if (!disposed && !document.hidden && !inFlight) timer = window.setTimeout(() => {
						refresh();
					}, Math.max(0, nextAt - Date.now()));
				};
				const refresh = async () => {
					if (inFlight || disposed || document.hidden) return;
					inFlight = true;
					try {
						const { response, value } = await requestJson(OPENAI_CODEX_AUTH_STATUS_PATH, {
							method: "GET",
							credentials: "same-origin",
							headers: { accept: "application/json" },
							signal: controller.signal
						});
						const usage = response.ok ? usageFromStatus(value) : void 0;
						failures = usage === void 0 ? Math.min(failures + 1, 5) : 0;
						if (!disposed && !controller.signal.aborted) setRequest(usage === void 0 ? { status: "hidden" } : {
							status: "ready",
							usage
						});
					} catch {
						failures = Math.min(failures + 1, 5);
						if (!disposed && !controller.signal.aborted) setRequest({ status: "hidden" });
					} finally {
						inFlight = false;
						nextAt = Date.now() + Math.min(9e5, USAGE_POLL_INTERVAL_MS * 2 ** Math.max(0, failures - 1));
						schedule();
					}
				};
				setRequest({ status: "loading" });
				refresh();
				document.addEventListener("visibilitychange", schedule);
				return () => {
					disposed = true;
					document.removeEventListener("visibilitychange", schedule);
					window.clearTimeout(timer);
					controller.abort();
				};
			}, [eligible, directory]);
			if (!eligible || request.status !== "ready" || request.usage === void 0) return null;
			const model = directoryState.current?.model;
			const fiveHour = quotaOf(request.usage, model, FIVE_HOUR_SECONDS);
			const weekly = quotaOf(request.usage, model, WEEK_SECONDS);
			const quotas = [...fiveHour === void 0 ? [] : [{
				kind: "five-hour",
				shortLabel: t("composerFiveHourShort"),
				summary: t("composerFiveHourQuotaSummary", {
					percent: formatPercent(fiveHour.remainingPercent),
					time: formatOpenAICodexResetAt(fiveHour.resetAt) ?? t("resetUnavailable")
				}),
				window: fiveHour
			}], ...weekly === void 0 ? [] : [{
				kind: "weekly",
				shortLabel: t("composerWeeklyShort"),
				summary: t("composerWeeklyQuotaSummary", {
					percent: formatPercent(weekly.remainingPercent),
					time: formatOpenAICodexResetAt(weekly.resetAt) ?? t("resetUnavailable")
				}),
				window: weekly
			}]];
			if (quotas.length === 0) return null;
			const summary = quotas.map((quota) => quota.summary).join("; ");
			const tooltipVisible = isHovered || isFocused;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				role: "status",
				"data-openai-codex-quota": quotas.map((quota) => quota.kind).join(","),
				"aria-label": summary,
				"aria-describedby": tooltipVisible ? tooltipId : void 0,
				tabIndex: 0,
				onMouseEnter: () => {
					setIsHovered(true);
				},
				onMouseLeave: () => {
					setIsHovered(false);
				},
				onFocus: () => {
					setIsFocused(true);
				},
				onBlur: () => {
					setIsFocused(false);
				},
				style: {
					display: "inline-flex",
					width: `70px`,
					minHeight: "28px",
					position: "relative",
					alignItems: "center",
					justifyContent: "center",
					flexDirection: "column",
					gap: "3px"
				},
				children: [quotas.map((quota) => {
					const progressColor = quotaProgressColor(quota.window.remainingPercent);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						"aria-hidden": "true",
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 4
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								width: 18,
								color: "var(--dsw-alias-label-tertiary)",
								fontSize: 9,
								lineHeight: "10px",
								textAlign: "right"
							},
							children: quota.shortLabel
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							"data-openai-codex-quota-track": quota.kind,
							style: {
								display: "block",
								width: `${QUOTA_PROGRESS_WIDTH_PX}px`,
								height: `${QUOTA_PROGRESS_TRACK_HEIGHT_PX}px`,
								borderRadius: "999px",
								backgroundColor: "var(--dsw-alias-border-l2)",
								overflow: "hidden"
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"data-openai-codex-quota-progress": quota.kind,
								"data-openai-codex-quota-color": progressColor.name,
								style: {
									display: "block",
									width: `${boundedQuotaPercent(quota.window.remainingPercent)}%`,
									height: "100%",
									borderRadius: "inherit",
									backgroundColor: progressColor.value
								}
							})
						})]
					}, quota.kind);
				}), tooltipVisible ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					id: tooltipId,
					role: "tooltip",
					"data-openai-codex-quota-tooltip": quotas.map((quota) => quota.kind).join(","),
					style: {
						position: "absolute",
						bottom: "calc(100% + 6px)",
						left: "50%",
						transform: "translateX(-50%)",
						zIndex: 1e3,
						whiteSpace: "nowrap",
						pointerEvents: "none",
						padding: "4px 8px",
						borderRadius: "6px",
						backgroundColor: "var(--dsw-specific-tip, #1f2329)",
						color: "var(--dsw-alias-label-primary, #ffffff)",
						boxShadow: "var(--dsw-shadow-lv2, 0 4px 12px rgb(0 0 0 / 12%))",
						fontSize: "12px",
						lineHeight: "18px"
					},
					children: summary
				}) : null]
			});
		}
		// src/client/OpenAICodexSpeedControl.tsx
		/** Explicit, nonpersistent conversation speed; a selected hint is not served-tier proof. */
		const SPEED_MODES = [
			"standard",
			"fast",
			"ultrafast"
		];
		const SPEED_ACTIVE_COLOR = "#f97316";
		/**
		* Compact legacy-style bolt button that anchors a Standard/Fast/Ultrafast menu,
		* mirroring the DSH permission-level toggle. The host's shared Menu primitive
		* portals the list into document.body, opens it upward above the bottom
		* anchored Composer row (portal + align end + side top) and keeps it inside
		* the viewport, repositioning on scroll and resize while open. The request
		* lifecycle and routes are unchanged. Account availability gates Ultrafast
		* exactly as before; Fast and Standard remain selectable.
		*/
		function OpenAICodexSpeedControl({ sessionId, model, t, available = true, selectionPending = false }) {
			const anchorRef = (0, react.useRef)(null);
			const [selection, setSelection] = (0, react.useState)();
			const [status, setStatus] = (0, react.useState)("loading");
			const [readAttempt, setReadAttempt] = (0, react.useState)(0);
			const [menuOpen, setMenuOpen] = (0, react.useState)(false);
			const [disclosureOpen, setDisclosureOpen] = (0, react.useState)(false);
			const controller = (0, react.useRef)(void 0);
			const buttonRef = (0, react.useRef)(null);
			const disclosureId = (0, react.useId)();
			(0, react.useEffect)(() => {
				if (selectionPending) {
					controller.current?.abort();
					controller.current = void 0;
					setMenuOpen(false);
					setDisclosureOpen(false);
					return;
				}
				const abort = new AbortController();
				controller.current = abort;
				setStatus("loading");
				requestJson(`${OPENAI_CODEX_SPEED_MODE_PATH}?sessionId=${encodeURIComponent(sessionId)}&model=${encodeURIComponent(model)}`, {
					method: "GET",
					credentials: "same-origin",
					headers: { accept: "application/json" },
					signal: abort.signal
				}).then(({ response, value }) => {
					if (abort.signal.aborted) return;
					const next = response.ok ? readConversationSpeed(value, model) : void 0;
					setSelection(next);
					setStatus(next === void 0 ? "unconfirmed" : "ready");
				}).catch(() => {
					if (!abort.signal.aborted) setStatus("unconfirmed");
				}).finally(() => {
					if (controller.current === abort) controller.current = void 0;
				});
				return () => {
					abort.abort();
					if (controller.current === abort) controller.current = void 0;
				};
			}, [
				sessionId,
				model,
				readAttempt,
				selectionPending
			]);
			(0, react.useEffect)(() => () => {
				controller.current?.abort();
			}, []);
			const select = (mode) => {
				if (selectionPending || status !== "ready" || selection === void 0 || controller.current !== void 0) return;
				const abort = new AbortController();
				controller.current = abort;
				setStatus("loading");
				requestJson(OPENAI_CODEX_SPEED_MODE_PATH, {
					method: "POST",
					credentials: "same-origin",
					headers: {
						accept: "application/json",
						"content-type": "application/json"
					},
					body: JSON.stringify({
						sessionId,
						model,
						generation: selection.generation,
						revision: selection.revision,
						mode
					}),
					signal: abort.signal
				}).then(({ response, value }) => {
					if (abort.signal.aborted) return;
					const next = response.ok ? readConversationSpeed(value, model) : void 0;
					if (next !== void 0 && next.mode === mode) {
						setSelection(next);
						setStatus("ready");
					} else setStatus("unconfirmed");
				}).catch(() => {
					if (!abort.signal.aborted) setStatus("unconfirmed");
				}).finally(() => {
					if (controller.current === abort) controller.current = void 0;
				});
			};
			const canUltra = available && selection?.modelSupported === true && selection.hasAccount && selection.selectionAvailable;
			const ultrafastReason = selection === void 0 || canUltra ? void 0 : t(selection.modelSupported ? "ultrafastUnavailable" : "ultrafastUnsupported");
			const ultrafastCopy = ultrafastReason === void 0 ? t("ultrafastDisclosure") : `${ultrafastReason} ${t("ultrafastDisclosure")}`;
			const closeMenu = () => {
				setMenuOpen(false);
				setDisclosureOpen(false);
			};
			const openMenu = () => {
				if (selectionPending || status !== "ready") return;
				setMenuOpen(true);
			};
			const choose = (mode) => {
				closeMenu();
				buttonRef.current?.focus();
				select(mode);
			};
			const onRowKeyDown = (event, mode) => {
				if (event.key === "Tab") {
					event.preventDefault();
					event.stopPropagation();
					closeMenu();
					buttonRef.current?.focus();
					return;
				}
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					choose(mode);
				}
			};
			const onInfoKeyDown = (event) => {
				if (event.key === "Tab" || event.key === "Escape") {
					event.preventDefault();
					event.stopPropagation();
					closeMenu();
					buttonRef.current?.focus();
				} else if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					event.stopPropagation();
					setDisclosureOpen((open) => !open);
				}
			};
			const onButtonKeyDown = (event) => {
				if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
				if (selectionPending || status !== "ready") return;
				event.preventDefault();
				if (!menuOpen) openMenu();
			};
			const busy = status === "loading" || selectionPending;
			const currentMode = status === "ready" ? selection?.mode : void 0;
			const active = currentMode === "fast" || currentMode === "ultrafast";
			const label = busy ? t("speedLoading") : status === "unconfirmed" ? t("speedRecover") : currentMode === "fast" ? t("speedMenuFastTitle") : currentMode === "ultrafast" ? t("speedMenuUltrafastTitle") : t("speedMenuStandardTitle");
			const disabled = busy;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				ref: anchorRef,
				style: {
					display: "inline-flex",
					position: "relative"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
					open: !selectionPending && menuOpen && status === "ready" && selection !== void 0,
					onClose: closeMenu,
					portal: true,
					align: "end",
					side: "top",
					autoFocus: true,
					getAnchorRect: () => anchorRef.current?.getBoundingClientRect() ?? null,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						ref: buttonRef,
						"data-openai-codex-speed-menu": currentMode ?? status,
						"aria-label": label,
						title: label,
						"aria-pressed": active,
						"aria-busy": busy,
						"aria-haspopup": "menu",
						"aria-expanded": menuOpen && !selectionPending,
						disabled,
						onClick: () => {
							if (status === "unconfirmed") {
								setReadAttempt((attempt) => attempt + 1);
								return;
							}
							if (menuOpen) closeMenu();
							else openMenu();
						},
						onKeyDown: onButtonKeyDown,
						style: {
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							width: 30,
							height: 30,
							padding: 0,
							border: 0,
							borderRadius: 8,
							background: "transparent",
							color: active ? SPEED_ACTIVE_COLOR : "var(--dsw-alias-label-secondary)",
							cursor: disabled ? "default" : "pointer",
							opacity: busy ? .6 : 1
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
							width: "16",
							height: "16",
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							focusable: "false",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								"data-openai-codex-speed-bolt": active ? "filled" : "outline",
								d: "M13.1 2.75 5.35 13.1h5.8l-.95 8.15 8.45-11.2h-5.9l.35-7.3Z",
								fill: active ? "currentColor" : "none",
								stroke: "currentColor",
								strokeWidth: "1.8",
								strokeLinejoin: "round"
							})
						})
					}), status === "ready" && currentMode === "ultrafast" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						"data-openai-codex-speed-ultrafast-hint": true,
						title: t("ultrafastDisclosure"),
						"aria-hidden": "true",
						style: {
							width: 6,
							height: 6,
							borderRadius: 3,
							background: SPEED_ACTIVE_COLOR,
							display: "inline-block",
							margin: "0 0 0 3px",
							flex: "0 0 auto"
						}
					})] }),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						id: disclosureId,
						style: {
							width: 138,
							maxWidth: "100%",
							boxSizing: "border-box",
							margin: disclosureOpen ? "0 0 3px" : 0,
							maxHeight: disclosureOpen ? "none" : 0,
							opacity: disclosureOpen ? 1 : 0,
							overflow: "hidden",
							padding: disclosureOpen ? "8px 8px 10px" : 0,
							fontSize: 12,
							lineHeight: "18px",
							color: "var(--dsw-alias-label-secondary)",
							whiteSpace: "normal",
							overflowWrap: "anywhere",
							borderBottom: `0.5px ${disclosureOpen ? "solid var(--dsw-alias-border-l2)" : "solid transparent"}`,
							transition: "opacity 140ms ease-out"
						},
						children: ultrafastCopy
					}), selection !== void 0 && SPEED_MODES.map((mode) => {
						const checked = selection.mode === mode;
						const itemDisabled = mode === "ultrafast" && !canUltra;
						const reason = mode === "ultrafast" ? itemDisabled ? ultrafastReason : t("ultrafastDisclosure") : void 0;
						const row = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"data-speed-mode": mode,
							"aria-checked": checked,
							disabled: itemDisabled,
							"aria-describedby": mode === "ultrafast" ? disclosureId : void 0,
							title: reason,
							onClick: () => {
								choose(mode);
							},
							onKeyDown: (event) => {
								onRowKeyDown(event, mode);
							},
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6,
								width: mode === "ultrafast" ? "auto" : "100%",
								flex: mode === "ultrafast" ? 1 : void 0,
								minHeight: mode === "ultrafast" ? 32 : void 0,
								padding: "6px 8px",
								border: 0,
								borderRadius: 6,
								background: "transparent",
								color: checked ? SPEED_ACTIVE_COLOR : "inherit",
								fontSize: 12,
								lineHeight: "18px",
								textAlign: "left",
								cursor: itemDisabled ? "default" : "pointer",
								opacity: itemDisabled ? .6 : 1
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								style: {
									width: 14,
									display: "inline-block",
									textAlign: "center"
								},
								children: checked ? "✓" : ""
							}), mode === "standard" ? t("speedStandard") : mode === "fast" ? t("speedFast") : "Ultrafast"]
						}, mode);
						if (mode !== "ultrafast") return row;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							role: "presentation",
							style: {
								display: "flex",
								alignItems: "center",
								minHeight: 32
							},
							children: [row, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								role: "menuitem",
								"aria-label": t("speedUltrafastDetails"),
								"aria-expanded": disclosureOpen,
								"aria-controls": disclosureId,
								"aria-describedby": disclosureId,
								onClick: (event) => {
									event.currentTarget.focus();
									setDisclosureOpen((open) => !open);
								},
								onKeyDown: onInfoKeyDown,
								onMouseEnter: (event) => {
									event.currentTarget.style.background = "var(--dsw-alias-interactive-bg-hover)";
								},
								onMouseLeave: (event) => {
									if (document.activeElement !== event.currentTarget) event.currentTarget.style.background = "transparent";
								},
								onFocus: (event) => {
									event.currentTarget.style.background = "var(--dsw-alias-interactive-bg-hover)";
									event.currentTarget.style.outline = "2px solid currentColor";
								},
								onBlur: (event) => {
									event.currentTarget.style.background = "transparent";
									event.currentTarget.style.outline = "";
								},
								style: {
									display: "inline-flex",
									alignItems: "center",
									justifyContent: "center",
									flex: "0 0 32px",
									width: 32,
									height: 32,
									marginRight: 4,
									padding: 0,
									border: 0,
									borderRadius: 6,
									background: "transparent",
									color: "var(--dsw-alias-label-secondary)",
									cursor: "pointer",
									outlineOffset: 2
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
									width: "12",
									height: "12",
									viewBox: "0 0 12 12",
									"aria-hidden": "true",
									focusable: "false",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "1.2",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
											cx: "6",
											cy: "6",
											r: "4.8"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 5.3v3" }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
											cx: "6",
											cy: "3.6",
											r: "0.6",
											fill: "currentColor",
											stroke: "none"
										})
									]
								})
							})]
						}, mode);
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					role: "status",
					"data-openai-codex-speed-status": status,
					style: {
						position: "absolute",
						width: 1,
						height: 1,
						margin: -1,
						padding: 0,
						overflow: "hidden",
						clip: "rect(0 0 0 0)",
						clipPath: "inset(50%)",
						whiteSpace: "nowrap",
						border: 0
					},
					children: label
				})]
			});
		}
		// src/client/OpenAICodexFastModeToggle.tsx
		/** Per-conversation OpenAI Codex speed control for the Composer row. */
		const CODEX_PROVIDER = "openai-codex";
		function isEligible(state) {
			const current = state.current;
			return (state.status === "ready" || state.status === "selecting") && current?.provider === CODEX_PROVIDER && typeof current.model === "string" && current.model.startsWith("gpt-");
		}
		/**
		* Render the session-addressed speed control only for GPT models on the exact
		* Codex provider. Every Codex GPT model gets the same compact
		* Standard/Fast/Ultrafast menu; Ultrafast itself stays model- and
		* account-gated inside the menu, so no model gets a second, legacy control.
		*/
		function OpenAICodexFastModeToggle(props) {
			const snapshot = (0, react.useSyncExternalStore)((listener) => props.directory.subscribe(listener), () => props.directory.getSnapshot(), () => props.directory.getSnapshot());
			if (!isEligible(snapshot)) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountScopedSpeedControl, {
				...props,
				model: snapshot.current.model,
				selectionPending: snapshot.status === "selecting"
			});
		}
		function AccountScopedSpeedControl(props) {
			const subscribe = (0, react.useCallback)((listener) => props.account?.subscribe(listener) ?? (() => void 0), [props.account]);
			const snapshot = (0, react.useCallback)(() => props.account?.getSnapshot(), [props.account]);
			const account = (0, react.useSyncExternalStore)(subscribe, snapshot, snapshot);
			const identity = account === void 0 ? "" : [
				account.accounts.find((row) => row.active)?.accountKey ?? "",
				account.status.status,
				account.operation.kind,
				account.authorizationRevision ?? 0
			].join(":");
			const available = account === void 0 || !account.busy && account.status.status === "signed-in";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexSpeedControl, {
				sessionId: props.sessionId,
				model: props.model,
				t: props.t,
				available,
				selectionPending: props.selectionPending
			}, props.sessionId + ":" + props.model + ":" + identity);
		}
		// src/client/locales.ts
		/** English copy for the OpenAI Codex Plugin configuration card. */
		const en = {
			speedStandard: "Standard",
			speedFast: "Fast",
			speedLoading: "Reading conversation speed…",
			speedRecover: "Speed unconfirmed. Read current selection",
			ultrafastUnsupported: "Ultrafast supports only Codex Astra and Sol61.",
			ultrafastDisclosure: "Ultrafast uses more quota. Account eligibility and the tier actually served are unverified. No automatic fallback.",
			speedUltrafastDetails: "Ultrafast details",
			ultrafastUnavailable: "Open a signed-in conversation to select Ultrafast. This does not establish account eligibility.",
			speedMenuStandardTitle: "Current: Standard speed. Click to choose a speed.",
			speedMenuFastTitle: "Current: Fast speed. Click to choose a speed.",
			speedMenuUltrafastTitle: "Current: Ultrafast speed. Click to choose a speed.",
			adaptiveTaskLanguage: "en",
			title: "Codex Connect",
			modelsProviderName: "Openai-Codex",
			modelsProviderSupport: "Powered by the Codex Connect plugin.",
			intro: "Use your ChatGPT subscription in dsh, with optional GPT Image generation and no API key.",
			runtimeHeading: "Runtime identity",
			runtimeRecheck: "Recheck identity",
			runtimeChecking: "Reading fresh Host identity…",
			runtimeUnavailable: "Host identity is unknown. Check this page’s DSH connection/authentication, then recheck; this does not prove the plugin is broken.",
			runtimeVersionsMatch: "Browser, Host plugin and installed package declare the same plugin version.",
			runtimeVersionsMismatch: "Observed plugin versions differ.",
			runtimeVersionsUnknown: "Some plugin version evidence is unavailable; consistency is unknown.",
			runtimeUnknownValue: "Unknown / not observed",
			runtimeClientVersion: "This page’s plugin",
			runtimeHostVersion: "Host-loaded plugin",
			runtimeInstalledVersion: "Installed package",
			runtimeDshVersion: "Selected DSH installation",
			runtimeMismatchHelp: "If only the page differs, refresh it. If Host and installed versions differ, save your work before a normal Host restart. This check performs neither action.",
			runtimeEvidenceBoundary: "DSH versions are selected-installation metadata. Matching version declarations do not prove identical package bytes, the Desktop shell version, or full feature acceptance.",
			runtimeDshCompatibility: "DSH pairing",
			runtimeDshVerified: "Verified version pairing",
			runtimeDshInRange: "In range, verification pending",
			runtimeDshKnownBad: "Excluded by compatibility policy",
			runtimeReceipt: "View diagnostic receipt",
			runtimePrivacy: "This identity check does not request an account/model, read OAuth contents, install dependencies or upload the receipt. The receipt excludes account identifiers, conversation content and filesystem paths.",
			accountHeading: "ChatGPT account",
			manageAccount: "Manage",
			manageAccounts: "Manage accounts",
			hideAccounts: "Hide accounts",
			addAccount: "Add account",
			savedAccounts: "Saved accounts",
			currentAccount: "Current",
			currentAccountDetail: "Current account",
			savedAccountDetail: "Saved account",
			useAccount: "Use this account",
			usingAccount: "In use",
			removeAccount: "Remove",
			signOutAll: "Sign out all accounts",
			activeAccountHelp: "Account changes apply to new Codex requests. Running requests are not changed.",
			addingAccountKeepsCurrent: "Browser authorization is still pending. The current account remains selected for new requests.",
			removeAccountTitle: "Remove “{name}”?",
			removeAccountCopy: "Its local authorization credential will be deleted. Other accounts are not signed out.",
			removeActiveAccountCopy: "Its local authorization credential will be deleted and “{name}” will become the current account.",
			removeLastAccountCopy: "This is the last saved account. Removing it signs Codex Connect out.",
			cancel: "Cancel",
			confirmRemove: "Confirm removal",
			authorize: "Authorize",
			continueAuthorization: "Continue authorization",
			reauthorize: "Reauthorize",
			viewQuota: "View quota",
			hideQuota: "Hide quota",
			moreSettings: "More settings",
			moreSettingsTitle: "Codex Connect settings",
			closeSettings: "Close",
			settingsSaveHint: "Save applies changes to both settings entries. Closing discards unsaved changes.",
			reopenAuthorization: "Reopen authorization",
			cancelSignIn: "Cancel sign-in",
			authorizationHelp: "You can reopen the authorization page or cancel and start again. Cancelling does not sign out an existing account.",
			manualCallbackToggle: "Finish authorization with a callback URL",
			manualCallbackHelp: "Using a browser on another device? After ChatGPT authorization, a localhost connection error is expected because DSH runs elsewhere. Copy the full URL from that browser’s address bar and paste it here, including the entire query string. If you returned to this page, use Continue authorization (or Reopen authorization) to rejoin the pending sign-in.",
			manualCallbackPrivacy: "This URL contains temporary sign-in secrets. Submit it only here; do not share it in chat, logs, or screenshots. The input is cleared after submission and is not saved.",
			manualCallbackLabel: "Full callback URL",
			manualCallbackSubmit: "Submit callback URL",
			callbackAccepted: "Callback accepted. Waiting for authorization to finish…",
			callbackInvalid: "The callback URL or authorization state is invalid. Copy the full URL from the current authorization and try again.",
			callbackNoPending: "No authorization is pending. Continue authorization or start sign-in again.",
			callbackFailed: "The callback could not be submitted. Try again or continue authorization.",
			callbackUnconfirmed: "The submission timed out and may have been accepted. Continuing to check authorization status…",
			modelsAccountHelp: "Proxy, model visibility, search and image options remain in Settings → Plugins → Codex Connect, or open them here:",
			expand: "Expand settings",
			collapse: "Collapse settings",
			loadingAccount: "Loading account…",
			signedOut: "Not signed in",
			signingIn: "Waiting for browser authorization…",
			signedIn: "Signed in",
			reauthRequired: "Sign in again",
			login: "Sign in with ChatGPT",
			loginAgain: "Sign in again",
			logout: "Sign out",
			working: "Working…",
			retry: "Retry",
			popupBlocked: "The browser blocked the sign-in window. Allow pop-ups for this dsh page and retry.",
			popupBlockedFallback: "The sign-in window could not be opened automatically. Use the link below to continue in your browser.",
			openLoginInBrowser: "Open ChatGPT sign-in page",
			usageLimits: "Usage limits",
			fiveHourLimit: "5-hour limit",
			weeklyLimit: "Weekly limit",
			hourLimit: "{count}-hour limit",
			usageWindow: "Usage window",
			percentRemaining: "{percent}% remaining",
			resetAt: "Resets {time}",
			resetUnavailable: "Reset time unavailable",
			composerWeeklyQuota: "Codex weekly quota",
			composerFiveHourShort: "5h",
			composerWeeklyShort: "7d",
			composerFiveHourQuotaSummary: "Codex 5-hour quota: {percent}% remaining; resets {time}",
			composerWeeklyQuotaSummary: "Codex weekly quota: {percent}% remaining; resets {time}",
			monthlyLimit: "Monthly credit limit",
			exactRemaining: "{remaining} of {limit} credits remaining",
			credits: "Credits",
			unlimited: "Unlimited",
			available: "Available",
			quotaUnavailable: "Usage limits are temporarily unavailable.",
			requestFailed: "The OpenAI Codex account request failed.",
			remoteOriginTitle: "Remote browser origin is not trusted",
			remoteOriginDescription: "Codex Connect accepts browser OAuth requests only from trusted local pages or origins explicitly approved by the device owner.",
			remoteOriginCommandHelp: "Run this command manually on the device that runs DSH, then reload this page. This page never runs it:",
			remoteOriginCopy: "Copy trust command",
			remoteOriginCopied: "Copied",
			remoteOriginCopyFailed: "Copy was unavailable. Copy the command manually.",
			desktopOriginTitle: "Desktop account request was rejected",
			desktopOriginDescription: "Fully quit and restart DSH Desktop, then try authorization again.",
			desktopOriginDiagnosticsHelp: "If the problem continues, check the Desktop runtime and Codex Connect versions and collect diagnostics for the Desktop profile. Web origin trust commands do not apply to the Desktop app.",
			configurationHeading: "Codex Connect configuration",
			settingsModules: "Settings modules",
			accountModule: "Account & quota",
			accountModuleSummary: "Status: {status}",
			modelsModule: "Models",
			networkModule: "Network",
			capabilitiesModule: "Capabilities",
			modelsModuleDefault: "All catalog models",
			modelsModuleSelected: "{count} model(s) shown",
			networkModuleDirect: "Direct connection",
			networkModuleProxy: "Proxy enabled",
			capabilitiesModuleEnabled: "{count} enabled",
			modelCatalog: "Models shown in the selector",
			modelCatalogIntro: "Choose which Codex models appear in model selectors. Existing conversations can continue using a hidden model.",
			modelCatalogLoading: "Loading available models…",
			modelCatalogFailed: "Available models could not be loaded.",
			modelContext: "Context",
			contextDefault: "Catalog default",
			contextCustom: "Custom",
			contextAdjust: "Adjust",
			contextHide: "Hide adjustment",
			contextTokens: "Context length",
			contextReset: "Restore default",
			contextSlider: "Adjust context budget",
			contextMaximum: "Configuration limit",
			contextLimitSource: "Source: official Codex configuration catalog (2026-09-05)",
			contextLimitFallback: "No higher configuration limit confirmed; capped at the installed catalog default.",
			contextAboveDefault: "Above the catalog default: larger requests may consume more quota or be rejected by your account or route. This plugin has not capacity-tested this range.",
			contextWarning: "Context overrides change client budgeting, not server capacity. An excessive value can cause requests to fail. Hiding a model keeps its budget. Changes apply after Save.",
			contextInvalid: "Enter a whole-number budget within the model’s configuration range, or choose Restore default.",
			capabilitiesHeading: "Optional capabilities",
			capabilitiesIntro: "Choose which extra Codex capabilities this dsh profile may register.",
			networkHeading: "Network connection",
			networkIntro: "Codex Connect uses a direct connection by default. When needed, detect a local proxy or enter one manually.",
			currentConnection: "Current connection",
			proxyEnabled: "Proxy enabled",
			directConnection: "Direct connection",
			directConnectionDescription: "Codex Connect does not use a dedicated proxy.",
			checkCurrentConnection: "Check current connection",
			checkingCurrentConnectionButton: "Checking…",
			checkingCurrentConnection: "Checking the saved proxy…",
			currentConnectionHealthy: "Connection is available.",
			currentConnectionFailed: "The saved proxy could not reach the Codex endpoint.",
			changeConnection: "Change connection",
			proxyConfigurationMethod: "Proxy configuration method",
			automaticDetection: "Automatic detection",
			manualEntry: "Manual entry",
			automaticDetectionHelp: "Checks common local proxy ports and environment variables without changing the saved connection.",
			scanLocalProxy: "Scan local proxies",
			manualProxyHelp: "Enter an HTTP(S) proxy address without credentials, a path, query, or fragment.",
			proxyCandidateHealthy: "Connection available",
			currentProxy: "Currently used",
			selectedProxy: "Selected",
			proxyDetectionFailedTitle: "No available proxy found",
			pendingProxy: "After saving, Codex Connect will use {proxyUrl}.",
			pendingDirect: "After saving, Codex Connect will stop using the proxy and connect directly.",
			customProxyActive: "Custom proxy selected: {proxyUrl}",
			detectProxy: "Detect proxy",
			detectingProxy: "Detecting…",
			configureProxyManually: "Configure manually",
			disableProxy: "Disable proxy",
			proxyCandidatesFound: "Working proxy candidates found. Choose one to stage it for activation.",
			keepDirectConnection: "Keep direct connection",
			useThisProxy: "Use this proxy",
			proxyDetectionFailed: "No working proxy candidate was found. Check DNS, connection refused, timeout, TLS, or proxy authentication errors, then try again.",
			proxyAddress: "Custom proxy address",
			testProxy: "Test proxy",
			testingProxy: "Testing…",
			proxyTestSucceeded: "Proxy reached the Codex endpoint (HTTP {status}).",
			proxyTestFailed: "Proxy test failed: {reason}.",
			proxyTestRequired: "Test this exact proxy address successfully before activation.",
			invalidProxyUrl: "Enter an HTTP(S) proxy origin without credentials or a path.",
			enableSearch: "Enable Codex search provider",
			enableSearchHelp: "Makes OpenAI Codex available and selects it for profile-wide web search while enabled.",
			searchModel: "Search model",
			searchMode: "Web access",
			modeCached: "Cached",
			modeIndexed: "Indexed",
			modeLive: "Live web",
			searchContextSize: "Search context",
			contextLow: "Low",
			contextMedium: "Medium",
			contextHigh: "High",
			searchMaxOutputTokens: "Maximum search output tokens",
			mediaHeading: "Astra media",
			enableMediaTools: "Enable audio and video analysis",
			enableMediaToolsHelp: "Each request sends your question and the entire file to OpenAI through your subscription, even for a short clip. Every call requires explicit upload approval, even in Full Access.",
			enableImageTool: "Enable view_image tool",
			enableImageToolHelp: "Allows approved local reads and public-network image fetches for vision-capable models.",
			enableImageGeneration: "Enable GPT Image generation",
			enableImageGenerationHelp: "Generate or edit images while keeping your current chat model, including DeepSeek. Image tools return selection handles for continued editing; only the selected target and reference images are sent to the image service.",
			newSessionSpeedMode: "Speed for new conversations",
			newSubagentSpeedMode: "Speed for new subagent conversations",
			legacySpeedDefault: "Use legacy Fast preference",
			newSessionSpeedHelp: "Independent opt-in defaults, applied once at startup. Legacy preferences are preserved when omitted or reset. Ultrafast applies only to signed-in Codex Astra/Sol61 sessions; sign-in is required before startup. Existing/manual choices stay unchanged; entitlement is not verified.",
			reasoningEffort: "Default reasoning effort",
			reasoningProviderDefault: "Provider default",
			reasoningEffortHelp: "Optional fallback for requests without an explicit effort. The selected model must support it; unsupported choices fail before dispatch. This does not change service tier.",
			enableNewSessionFastMode: "Fast Mode for new conversations",
			enableNewSessionFastModeHelp: "Off by default. New top-level conversations using Codex request priority service; existing conversations and their manual choices stay unchanged. Priority may use quota faster.",
			enableNewSubagentFastMode: "Fast Mode for new subagent conversations",
			enableNewSubagentFastModeHelp: "A separate opt-in default for new subagent conversations using Codex. Off by default; it does not inherit the top-level setting.",
			retiredReserveNotice: "Luna Reserve has been removed; legacy settings are ignored. Select an ordinary model explicitly to continue an old Reserve conversation.",
			enableDaybreakBlue: "Enable Daybreak Blue",
			enableDaybreakBlueHelp: "Requests Daybreak Blue on every OpenAI-Codex model turn. Your ChatGPT account and selected model must be eligible; OpenAI may reject unsupported or unauthorized requests, and other cybersecurity safeguards still apply.",
			daybreakSaving: "Saving Daybreak setting…",
			daybreakSaved: "Daybreak setting saved.",
			daybreakSaveFailed: "Could not save the Daybreak setting. Try again or use More settings.",
			enableNativeCompaction: "Codex native context management",
			enableNativeCompactionHelp: "Automatically use Codex native compaction when a long conversation needs context management. It aims to retain key requirements and task progress so long tasks can continue with less repeated background.",
			nativeCompactionBadge: "Experimental · off by default",
			nativeCompactionConsent: "Enable and save to authorize automatic handling for Codex conversations in this profile, without triggering or confirming each compaction. This does not switch models, change reasoning effort, or enable other capabilities.",
			nativeCompactionRisk: "Compaction can lose details; it is not a complete copy of the conversation.",
			nativeCompactionDetails: "Timing, disabling, and fallback",
			nativeCompactionHostPolicy: "Uses DSH’s existing context-management timing and thresholds. If the host has explicitly disabled automatic compaction or has no compaction service, this switch does not override that host configuration.",
			nativeCompactionDisableHelp: "If native compaction is unavailable, DSH can use its normal summary path. Disabling stops new native compactions; in-flight requests may finish and existing native session checkpoints remain readable.",
			nativeCompactionSavedOn: "Saved setting: enabled",
			nativeCompactionSavedOff: "Saved setting: disabled",
			nativeCompactionPending: "Change not saved",
			imageModelHint: "Image route model hint",
			imageModelHintDefault: "Default: gpt-image-2; clear to restore",
			imageModelHintHelp: "Optional unverified route hint; it may be ignored or rejected and does not guarantee the returned model.",
			invalidImageModelHint: "Use an empty value or 1–128 ASCII letters, digits, dots, underscores, or hyphens, starting with a letter or digit.",
			enableAutoReview: "Codex Auto-review (Approve for me)",
			enableAutoReviewHelp: "Send eligible approval requests from OpenAI-Codex sessions to a separate Codex reviewer. This changes who reviews; it does not expand DSH file, network, or tool permissions.",
			autoReviewOfficialBadge: "Official Codex capability",
			autoReviewDetails: "What is sent and how failures are handled",
			autoReviewDisclosure: "Review requests send recent conversation text, relevant tool calls and results, tool arguments, the working directory, and the planned action to chatgpt.com. Hidden reasoning and stored credentials are not sent.",
			autoReviewFailureDisclosure: "If the reviewer cannot complete, DSH keeps human approval. An explicit denial blocks the action.",
			autoReviewOfficialDocs: "OpenAI Auto-review documentation",
			autoReviewConfirmTitle: "Enable Codex Auto-review?",
			autoReviewCancel: "Cancel",
			autoReviewConfirm: "Confirm",
			generating: "Generating image",
			generatingDetail: "Image generation is in progress. Stopping cancels the current turn.",
			cancelGeneration: "Stop this turn",
			cancelingGeneration: "Stopping…",
			promptLabel: "Prompt used for image generation",
			copyPrompt: "Copy prompt",
			promptCopied: "Copied",
			promptCopyFailed: "Copy unavailable",
			completed: "Image generated",
			retryGeneration: "Try again",
			regenerate: "Generate another",
			editImage: "Modify this image",
			imageEdited: "Image edited",
			imageEditing: "Editing image…",
			editInstructions: "What should change?",
			editTarget: "Image to modify",
			selectEditTarget: "Select one image",
			submitImageEdit: "Send edit request",
			cancelImageEdit: "Cancel edit",
			choosePreviewEdit: "Use this conversation preview (the original is unavailable)",
			previewEditNotice: "Only the saved preview is available. Editing it may reduce image quality.",
			retryImageEdit: "Repeat this edit",
			editFrom: "Edited from {source}; {count} reference image(s).",
			imageRequestUncertain: "The service may still be processing this request. Repeating it can consume additional quota.",
			imageUnknownFailure: "The image request failed. Private service details are hidden; check the selected images and account before trying again.",
			imageInputRecovery: "Correct the selection or instructions in the conversation before retrying. Specify whether to edit the uploaded copy or the stored original; repeating these inputs will not resolve this error.",
			imageStorageRecovery: "Check local storage and available space before trying again. The service may already have processed this request.",
			retryRequest: "Retry the previous image generation.",
			regenerateRequest: "Generate another image with the previous image prompt unchanged.",
			editRequest: "Continue from the previous image. Ask me what I want to change before generating a new image.",
			actionSending: "Sending…",
			actionFailed: "The follow-up request could not be sent.",
			failed: "Image generation failed",
			canceled: "Image generation canceled",
			canceledDetail: "Local waiting stopped. The request may still be processing.",
			unknownResult: "The image result could not be displayed safely.",
			imagePreviewUnavailable: "The original is saved, but its conversation preview is unavailable. Download the original or modify this image; no new generation is needed to recover it.",
			imageDetails: "Image details",
			imageDetail: "{name}: {format} · {width} × {height} · {size}",
			originalImageDetail: "Original {name}: {format} · {width} × {height} · {size}",
			previewImageDetail: "Conversation preview: {format} · {width} × {height} · {size}",
			download: "Download",
			downloadNamed: "Download {name}",
			downloadOriginal: "Download original",
			downloadOriginalNamed: "Download original {name}",
			downloadPreview: "Download preview",
			downloadPreviewNamed: "Download preview {name}",
			downloading: "Downloading…",
			downloadFailed: "Download failed. Retry",
			image: "Generated image",
			open: "Open image preview",
			openNamed: "Open {name}",
			loading: "Loading image",
			loadFailed: "Image could not be loaded. Retry",
			lightboxDialog: "Image preview",
			lightboxClose: "Close image preview",
			lightboxZoomIn: "Zoom in",
			lightboxZoomOut: "Zoom out",
			lightboxReset: "Fit image",
			routingNote: "These settings never change the default model. Codex Search temporarily owns the profile-wide search route while enabled.",
			settingsLoading: "Loading plugin settings…",
			settingsUnavailable: "Plugin settings are unavailable in this dsh profile.",
			settingsReadOnly: "This profile exposes plugin settings as read-only.",
			invalidSearchModel: "Enter a search model.",
			invalidSearchTokens: "Maximum search output tokens must be a positive whole number.",
			save: "Save changes",
			saving: "Saving…",
			discard: "Discard",
			settingsSaved: "Saved",
			settingsSaveFailed: "The settings could not be saved. Your unsaved changes are still available; retry or discard them.",
			updateHeading: "Codex Connect updates",
			compatibilityPluginUpdateTitle: "Update Codex Connect first",
			compatibilityPluginUpdateBody: "Your installed plugin is not verified with this DSH version, but the latest plugin is. Update the plugin before DSH.",
			compatibilityPluginSame: "Codex Connect: {version} · Up to date",
			compatibilityPluginDifferent: "Codex Connect: Current {current} · Latest {latest}",
			compatibilityPluginCurrentOnly: "Codex Connect: Current {current} · Latest version unavailable",
			currentVersion: "Current version: {version}",
			checkForUpdates: "Check for updates",
			updateLastChecked: "Last checked: {time}",
			checkingForUpdates: "Checking for updates…",
			upToDate: "You are using the latest available version ({version}).",
			updateCheckUnavailable: "Update information is unavailable right now. Check again later.",
			newVersionAvailable: "New version available: {version}",
			whatMatters: "What matters for you",
			versionSummary: "Current {current} · {count} published release(s) behind",
			versionSummaryUnknown: "Current {current} · release gap unavailable",
			versionsBehind: "{count} published release(s) behind your current version.",
			versionsBehindUnknown: "The number of releases between these versions is unavailable.",
			noCuratedHighlights: "No user-facing highlights were provided. See the full release notes for technical details.",
			updateHighlightTrustedOrigins: "Remote browser access can now be explicitly trusted for a LAN setup.",
			updateHighlightRuntimeCompatibility: "Added a compatibility check and diagnostics so you can see whether the DSH and Node versions are supported.",
			updateHighlightQuotaFastMode: "Added per-conversation Fast Mode and GPT quota/reset indicators in the Composer.",
			updateHighlightDshRc7: "Added compatibility with DSH rc.7 plugin slots and a clearer runtime compatibility check.",
			updateHighlightSearchStability: "Improved search-session stability so new search records remain readable after restarts.",
			updateHighlightImageGeneration: "Added optional GPT Image generation in the Codex Connect settings and a preview card in the conversation.",
			updateHighlightOauthHistory: "Added safer session-history migration and a sign-in fallback when the account needs to reconnect.",
			updateHighlightModelVisibility: "You can now choose which Codex models appear in model selectors.",
			updateHighlightProxyConnection: "Added opt-in Codex proxy detection with explicit confirmation and a visible direct-connection fallback.",
			updateHighlightModelsAccount: "Added an Openai-Codex account card in Models settings for authorization, quota, and shared plugin settings.",
			updateHighlightContextBudget: "Added bounded per-model context budget controls while preserving each catalog default until you save an override.",
			updateHighlightAutoReviewProbe: "Added an explicit, synthetic probe for checking whether the hidden Codex approval reviewer is available without enabling it.",
			updateHighlightAutoReview: "Added optional Codex Auto-review for eligible Harness approvals, with first-use disclosure, fail-closed human fallback, and an exact-retry override.",
			updateHighlightAstraCompatibility: "Added GPT-6-Astra compatibility metadata when the installed upstream catalog does not provide the model.",
			updateHighlightMultiAccount: "Added management for multiple ChatGPT accounts; starting or cancelling authorization preserves existing accounts.",
			updateHighlightSearchRoute: "Enabling Codex Search now selects the profile-wide search route; disabling it restores the previous provider.",
			updateHighlightImageModelHint: "Added an optional profile-scoped image route model hint. It is unverified, may be ignored or rejected, and does not guarantee the returned model.",
			viewTechnicalDetails: "View technical details",
			hideTechnicalDetails: "Hide technical details",
			technicalDetailsHeading: "Technical changes",
			viewGithubLink: "View GitHub link",
			viewFullChangelog: "View full changelog",
			viewReleaseNotes: "View update notes",
			hideReleaseNotes: "Hide update notes",
			releaseNotesUnavailable: "Release notes are available on the release page.",
			openReleasePage: "Open release page",
			copyForAgent: "Copy for Agent",
			agentPromptCopied: "Agent prompt copied",
			agentPromptCopyFailed: "Copy was unavailable. Copy the Agent prompt manually.",
			agentUpgradePrompt: "Please inspect this project’s published installation instructions and identify whether the current DSH is Desktop or Web before preparing a compatible plugin upgrade for the correct profile. Preserve credentials and user defaults; do not force version checks or start another Host: {repository}",
			agentUpgradeHelp: "Copy this short request to your Agent. It can inspect the project instructions and choose the appropriate install or update method.",
			agentUpgradeFinish: "After the Agent reports completion, return here and check the installed version again.",
			upgradeStepsHeading: "How to upgrade",
			recheckAfterUpgrade: "Done — check again",
			recheckingAfterUpgrade: "Checking after upgrade…",
			upgradeStillAvailable: "The Host still reports plugin version {version}. Check Runtime identity before deciding whether to refresh or restart.",
			upgradeCheckSuccess: "The Host reports the latest published plugin version. Check Runtime identity in plugin settings for installed-package and page versions.",
			dismissUpdate: "Later"
		};
		/** Chinese copy for the OpenAI Codex Plugin configuration card. */
		const zh = {
			speedStandard: "标准",
			speedFast: "Fast",
			speedLoading: "正在读取会话速度…",
			speedRecover: "速度尚未确认，读取当前选择",
			ultrafastUnsupported: "Ultrafast 仅支持 Codex Astra 和 Sol61。",
			ultrafastDisclosure: "Ultrafast 消耗更多额度。账户资格及实际服务等级尚未核实，失败时不会自动回退。",
			speedUltrafastDetails: "Ultrafast 说明",
			ultrafastUnavailable: "请打开已登录账户的会话以选择 Ultrafast；这不代表账户具备使用资格。",
			speedMenuStandardTitle: "当前：标准速度。点击选择速度。",
			speedMenuFastTitle: "当前：Fast 速度。点击选择速度。",
			speedMenuUltrafastTitle: "当前：Ultrafast 速度。点击选择速度。",
			adaptiveTaskLanguage: "zh",
			title: "Codex Connect",
			modelsProviderName: "Openai-Codex",
			modelsProviderSupport: "由 Codex Connect 插件提供支持。",
			intro: "使用 ChatGPT 订阅在 dsh 中调用模型，并可使用 GPT Image 生成图片，无需 API Key。",
			runtimeHeading: "运行身份",
			runtimeRecheck: "重新核对身份",
			runtimeChecking: "正在读取本次 Host 身份…",
			runtimeUnavailable: "Host 身份未知。请确认此页面已连接 DSH 并通过宿主认证，再重新核对；这不代表插件已损坏。",
			runtimeVersionsMatch: "页面、Host 插件和磁盘安装包声明的插件版本一致。",
			runtimeVersionsMismatch: "已观察到的插件版本不一致。",
			runtimeVersionsUnknown: "部分插件版本证据不可用，目前无法确认是否一致。",
			runtimeUnknownValue: "未知 / 未观察到",
			runtimeClientVersion: "当前页面插件",
			runtimeHostVersion: "Host 已加载插件",
			runtimeInstalledVersion: "磁盘安装包",
			runtimeDshVersion: "所选 DSH 安装",
			runtimeMismatchHelp: "仅页面版本不同，请刷新页面；Host 与安装版本不同，请先保存工作，再正常重启 Host。本次检查不会执行这些操作。",
			runtimeEvidenceBoundary: "DSH 版本来自所选安装的元数据。版本声明一致不证明安装包字节一致，也不证明 Desktop 主程序版本或全部功能已验收。",
			runtimeDshCompatibility: "DSH 兼容组合",
			runtimeDshVerified: "已验证版本组合",
			runtimeDshInRange: "在安装范围内，尚未验证",
			runtimeDshKnownBad: "已被兼容性策略排除",
			runtimeReceipt: "查看诊断回执",
			runtimePrivacy: "这次身份检查不请求账户或模型、不读取 OAuth 内容、不安装依赖，也不上传回执。回执不含账户标识、会话内容或文件系统路径。",
			accountHeading: "ChatGPT 账户",
			manageAccount: "管理",
			manageAccounts: "管理账户",
			hideAccounts: "收起账户",
			addAccount: "添加账户",
			savedAccounts: "已保存账户",
			currentAccount: "当前",
			currentAccountDetail: "当前账户",
			savedAccountDetail: "已保存账户",
			useAccount: "使用此账户",
			usingAccount: "正在使用",
			removeAccount: "移除",
			signOutAll: "退出所有账户",
			activeAccountHelp: "账户变更只影响之后发起的 Codex 请求，不会改变正在运行的请求。",
			addingAccountKeepsCurrent: "浏览器授权尚未完成。新请求仍会继续使用当前账户。",
			removeAccountTitle: "移除“{name}”？",
			removeAccountCopy: "该账户的本地授权凭据将被删除，不会退出其他账户。",
			removeActiveAccountCopy: "该账户的本地授权凭据将被删除，并切换到“{name}”。",
			removeLastAccountCopy: "这是最后一个已保存账户；移除后 Codex Connect 将退出登录。",
			cancel: "取消",
			confirmRemove: "确认移除",
			authorize: "授权",
			continueAuthorization: "继续授权",
			reauthorize: "重新授权",
			viewQuota: "查看额度",
			hideQuota: "收起额度",
			moreSettings: "更多设置",
			moreSettingsTitle: "Codex Connect 设置",
			closeSettings: "关闭",
			settingsSaveHint: "保存后两处设置同步生效；关闭将放弃未保存的修改。",
			reopenAuthorization: "重新打开授权",
			cancelSignIn: "取消登录",
			authorizationHelp: "可以重新打开授权页，或取消后重试。取消登录不会退出已有账户。",
			manualCallbackToggle: "使用回调 URL 完成授权",
			manualCallbackHelp: "浏览器与 DSH 不在同一台设备上？完成 ChatGPT 授权后，浏览器可能提示 localhost 连接失败，这是因为 DSH 在另一台设备上运行。请复制该浏览器地址栏中的完整 URL（包括全部查询参数），并粘贴到这里。如果重新回到此页面，可点击“继续授权”或“重新打开授权”接续待完成的登录。",
			manualCallbackPrivacy: "此 URL 包含临时登录机密，只应提交到这里，请勿分享到聊天、日志或截图中。输入会在提交后清空，不会保存。",
			manualCallbackLabel: "完整回调 URL",
			manualCallbackSubmit: "提交回调 URL",
			callbackAccepted: "已接受回调，正在等待授权完成…",
			callbackInvalid: "回调 URL 或授权状态无效。请复制当前授权的完整 URL 后重试。",
			callbackNoPending: "当前没有待完成的授权，请继续授权或重新登录。",
			callbackFailed: "无法提交回调，请重试或继续授权。",
			callbackUnconfirmed: "提交超时，但可能已被接受。正在继续检查授权状态…",
			modelsAccountHelp: "代理、模型显示、搜索和图片选项仍可在“设置 → 插件 → Codex Connect”中管理，也可直接打开：",
			expand: "展开设置",
			collapse: "折叠设置",
			loadingAccount: "正在加载账户信息…",
			signedOut: "尚未登录",
			signingIn: "正在等待浏览器授权…",
			signedIn: "已登录",
			reauthRequired: "需要重新登录",
			login: "使用 ChatGPT 登录",
			loginAgain: "重新登录",
			logout: "退出登录",
			working: "处理中…",
			retry: "重试",
			popupBlocked: "浏览器阻止了登录窗口。请允许此 dsh 页面弹出窗口后重试。",
			popupBlockedFallback: "无法自动打开登录窗口。请使用下面的链接在浏览器中继续登录。",
			openLoginInBrowser: "打开 ChatGPT 登录页面",
			usageLimits: "使用额度",
			fiveHourLimit: "5 小时额度",
			weeklyLimit: "每周额度",
			hourLimit: "{count} 小时额度",
			usageWindow: "使用额度",
			percentRemaining: "剩余 {percent}%",
			resetAt: "{time} 重置",
			resetUnavailable: "重置时间不可用",
			composerWeeklyQuota: "Codex 周额度",
			composerFiveHourShort: "5h",
			composerWeeklyShort: "7d",
			composerFiveHourQuotaSummary: "Codex 5 小时额度：剩余 {percent}%；重置时间 {time}",
			composerWeeklyQuotaSummary: "Codex 周额度：剩余 {percent}%；重置时间 {time}",
			monthlyLimit: "每月信用额度",
			exactRemaining: "剩余 {remaining} / {limit} credits",
			credits: "Credits",
			unlimited: "无限",
			available: "可用",
			quotaUnavailable: "暂时无法获取使用额度。",
			requestFailed: "OpenAI Codex 账户请求失败。",
			remoteOriginTitle: "未信任远程浏览器 origin",
			remoteOriginDescription: "Codex Connect 只接受来自本机页面或设备所有者明确批准的 origin 的浏览器 OAuth 请求。",
			remoteOriginCommandHelp: "请在运行 DSH 的设备上手动执行下面的服务器命令，然后重新加载此页面。本页面不会自动执行：",
			remoteOriginCopy: "复制授权命令",
			remoteOriginCopied: "已复制",
			remoteOriginCopyFailed: "当前无法访问剪贴板，请手动复制命令。",
			desktopOriginTitle: "桌面端账户请求被拒绝",
			desktopOriginDescription: "请完全退出并重新启动 DSH 桌面应用，然后再次尝试授权。",
			desktopOriginDiagnosticsHelp: "如果问题仍然存在，请检查桌面端运行时和 Codex Connect 的版本，并收集桌面端 profile 的诊断信息。Web origin 授权命令不适用于桌面应用。",
			configurationHeading: "Codex Connect 配置",
			settingsModules: "设置模块",
			accountModule: "账户与额度",
			accountModuleSummary: "状态：{status}",
			modelsModule: "模型",
			networkModule: "网络",
			capabilitiesModule: "能力",
			modelsModuleDefault: "显示全部目录模型",
			modelsModuleSelected: "已显示 {count} 个模型",
			networkModuleDirect: "当前直连",
			networkModuleProxy: "已启用代理",
			capabilitiesModuleEnabled: "已启用 {count} 项",
			modelCatalog: "模型选择器中显示的模型",
			modelCatalogIntro: "选择要在模型选择器中显示的 Codex 模型；隐藏模型后，已有会话仍可继续使用。",
			modelCatalogLoading: "正在加载可用模型…",
			modelCatalogFailed: "无法加载可用模型。",
			modelContext: "上下文",
			contextDefault: "目录默认",
			contextCustom: "自定义",
			contextAdjust: "调整",
			contextHide: "收起调整",
			contextTokens: "上下文长度",
			contextReset: "恢复默认",
			contextSlider: "调整上下文预算",
			contextMaximum: "配置上限",
			contextLimitSource: "依据：Codex 官方配置目录（2026-09-05）",
			contextLimitFallback: "尚未确认更高配置上限，暂以已安装目录的默认值为上限。",
			contextAboveDefault: "已超过目录默认值：请求可能消耗更多额度，或被当前账号、通道拒绝。本插件未对该范围进行容量实测。",
			contextWarning: "调整的是本地上下文预算，不会扩大服务端容量；设置过高可能导致请求失败。隐藏模型会保留其预算，修改在保存后生效。",
			contextInvalid: "请输入模型配置范围内的整数预算，或点击“恢复默认”。",
			capabilitiesHeading: "可选能力",
			capabilitiesIntro: "选择允许此 dsh profile 注册哪些额外的 Codex 能力。",
			networkHeading: "网络连接",
			networkIntro: "Codex Connect 默认直连。需要代理时，可以自动检测或手动输入地址。",
			currentConnection: "当前连接",
			proxyEnabled: "代理已启用",
			directConnection: "直连",
			directConnectionDescription: "不经过 Codex Connect 专用代理。",
			checkCurrentConnection: "检查当前连接",
			checkingCurrentConnectionButton: "检查中…",
			checkingCurrentConnection: "正在检查已保存的代理…",
			currentConnectionHealthy: "连接正常。",
			currentConnectionFailed: "已保存的代理无法到达 Codex 端点。",
			changeConnection: "更改连接",
			proxyConfigurationMethod: "代理配置方式",
			automaticDetection: "自动检测",
			manualEntry: "手动输入",
			automaticDetectionHelp: "检测本机常见代理端口和环境变量，不会修改当前设置。",
			scanLocalProxy: "扫描本机代理",
			manualProxyHelp: "输入不含账号、密码、路径、查询参数或片段的 HTTP(S) 代理地址。",
			proxyCandidateHealthy: "连接正常",
			currentProxy: "当前使用",
			selectedProxy: "已选择",
			proxyDetectionFailedTitle: "未发现可用代理",
			pendingProxy: "保存后将使用代理 {proxyUrl}。",
			pendingDirect: "保存后将停用代理并改为直连。",
			customProxyActive: "已选择自定义代理：{proxyUrl}",
			detectProxy: "检测代理",
			detectingProxy: "正在检测…",
			configureProxyManually: "手动配置",
			disableProxy: "停用代理",
			proxyCandidatesFound: "找到了可用的代理候选地址。请选择一个，将其暂存以便启用。",
			keepDirectConnection: "保持直连",
			useThisProxy: "使用此代理",
			proxyDetectionFailed: "没有找到可用代理。请检查 DNS、连接被拒绝、超时、TLS 或代理认证错误后重试。",
			proxyAddress: "自定义代理地址",
			testProxy: "测试代理",
			testingProxy: "正在测试…",
			proxyTestSucceeded: "代理已到达 Codex 端点（HTTP {status}）。",
			proxyTestFailed: "代理测试失败：{reason}。",
			proxyTestRequired: "启用前必须先成功测试当前这个代理地址。",
			invalidProxyUrl: "请输入不含凭据或路径的 HTTP(S) 代理 origin。",
			enableSearch: "启用 Codex 搜索提供方",
			enableSearchHelp: "让 OpenAI Codex 可用，并在启用期间将它选为整个 profile 的 Web 搜索提供方。",
			searchModel: "搜索模型",
			searchMode: "联网方式",
			modeCached: "缓存",
			modeIndexed: "索引",
			modeLive: "实时联网",
			searchContextSize: "搜索上下文",
			contextLow: "低",
			contextMedium: "中",
			contextHigh: "高",
			searchMaxOutputTokens: "搜索最大输出 Tokens",
			mediaHeading: "Astra 媒体",
			enableMediaTools: "启用音频和视频分析",
			enableMediaToolsHelp: "每次请求都会通过当前账户的订阅将你的问题和整个文件发送给 OpenAI，即使只分析一个短片段。即使启用了完全访问权限，每次上传也需要明确审批。",
			enableImageTool: "启用 view_image 工具",
			enableImageToolHelp: "允许具备视觉能力的模型在审批后读取本地图片或获取公网图片。",
			enableImageGeneration: "启用 GPT Image 图片生成",
			enableImageGenerationHelp: "保持当前聊天模型（包括 DeepSeek）即可生成或编辑图片，无需切换模型。图片工具会返回选图句柄，便于继续修改；仅将本次选定的主图和参考图发送给图片服务。",
			newSessionSpeedMode: "新对话默认速度",
			newSubagentSpeedMode: "新子代理默认速度",
			legacySpeedDefault: "沿用旧 Fast 偏好",
			newSessionSpeedHelp: "主对话和子代理独立选择，仅在新会话启动时应用一次；省略或重置时保留旧 Fast 偏好。Ultrafast 仅用于已登录的 Codex Astra/Sol61 会话，须先登录再启动；不改变已有或手动选择，不验证账户权益。",
			reasoningEffort: "默认推理强度",
			reasoningProviderDefault: "使用提供方默认值",
			reasoningEffortHelp: "仅在请求未显式指定强度时使用。所选模型必须支持该值，否则在发送前报错；不会改变服务档位。",
			enableNewSessionFastMode: "新对话默认使用 Fast Mode",
			enableNewSessionFastModeHelp: "默认关闭。开启后，新建的主对话在使用 Codex 时请求优先服务；不改变已有对话或手动选择，可能更快消耗额度。",
			enableNewSubagentFastMode: "新子代理对话默认使用 Fast Mode",
			enableNewSubagentFastModeHelp: "独立于主对话的可选默认值，默认关闭；新子代理对话在使用 Codex 时请求优先服务，不自动继承主对话设置。",
			retiredReserveNotice: "Luna Reserve 已移除；旧开关不再生效。请为旧 Reserve 会话明确选择一个普通模型后继续。",
			enableDaybreakBlue: "启用 Daybreak Blue",
			enableDaybreakBlueHelp: "为每个 OpenAI-Codex 模型回合请求 Daybreak Blue。ChatGPT 账户和所选模型必须具备资格；不支持或未授权的请求会被 OpenAI 拒绝，其他网络安全防护仍然适用。",
			daybreakSaving: "正在保存 Daybreak 设置…",
			daybreakSaved: "Daybreak 设置已保存。",
			daybreakSaveFailed: "无法保存 Daybreak 设置。请重试或使用“更多设置”。",
			enableNativeCompaction: "Codex 原生上下文管理",
			enableNativeCompactionHelp: "对话变长、需要整理上下文时，自动使用 Codex 原生压缩能力，尽量保留关键要求和任务进展，帮助长任务持续进行，减少重新交代背景。",
			nativeCompactionBadge: "实验性 · 默认关闭",
			nativeCompactionConsent: "开启并保存即授权自动处理，无需逐次手动触发或确认。作用于当前配置中的 Codex 会话，不会因此切换模型、调整推理强度或开启其他功能。",
			nativeCompactionRisk: "上下文压缩可能丢失部分细节，不等于完整保存全部对话信息。",
			nativeCompactionDetails: "整理时机、关闭与异常处理",
			nativeCompactionHostPolicy: "沿用 DSH 的上下文整理时机与阈值；如果宿主已明确禁用自动整理，或没有加载整理服务，本开关不会改写宿主配置。",
			nativeCompactionDisableHelp: "原生压缩不可用时，可回退到 DSH 原有摘要。关闭后不再发起新的原生压缩；正在执行的请求可能完成，已有的原生会话存档仍可恢复。",
			nativeCompactionSavedOn: "当前已保存：开启",
			nativeCompactionSavedOff: "当前已保存：关闭",
			nativeCompactionPending: "更改尚未保存",
			imageModelHint: "图片路由模型提示",
			imageModelHintDefault: "默认：gpt-image-2；清空可恢复",
			imageModelHintHelp: "可选的未验证路由提示；服务端可能忽略或拒绝，不能保证返回的模型。",
			invalidImageModelHint: "请输入空值，或输入 1–128 个 ASCII 字母、数字、点、下划线或连字符，且必须以字母或数字开头。",
			enableAutoReview: "Codex 自动审查（代我审批）",
			enableAutoReviewHelp: "将 OpenAI-Codex 会话中原本需要你确认的部分操作交给独立的 Codex 审查器。它只更换审批者，不会扩大 DSH 的文件、网络或工具权限。",
			autoReviewOfficialBadge: "Codex 官方能力",
			autoReviewDetails: "了解发送内容与失败处理",
			autoReviewDisclosure: "审查时，近期对话、相关工具调用与结果、工具参数、工作目录和待执行动作会发送到 chatgpt.com；隐藏推理和已保存凭据不会发送。",
			autoReviewFailureDisclosure: "审查器无法完成时仍由你审批；明确拒绝的操作不会执行。",
			autoReviewOfficialDocs: "查看 OpenAI Auto-review 官方文档",
			autoReviewConfirmTitle: "启用 Codex 自动审查？",
			autoReviewCancel: "取消",
			autoReviewConfirm: "确认",
			generating: "正在生成图片",
			generatingDetail: "图片生成正在进行中。停止操作会取消当前回合。",
			cancelGeneration: "停止当前回合",
			cancelingGeneration: "正在停止…",
			promptLabel: "用于生成图片的提示词",
			copyPrompt: "复制提示词",
			promptCopied: "已复制",
			promptCopyFailed: "无法复制",
			completed: "图片已生成",
			retryGeneration: "再次尝试",
			regenerate: "再生成一张",
			editImage: "基于此图修改",
			imageEdited: "图片已编辑",
			imageEditing: "正在编辑图片…",
			editInstructions: "需要修改什么？",
			editTarget: "要修改的图片",
			selectEditTarget: "请选择一张图片",
			submitImageEdit: "发送修改请求",
			cancelImageEdit: "取消修改",
			choosePreviewEdit: "使用此对话预览图（原图不可用）",
			previewEditNotice: "只有已保存的预览图可用，使用它编辑可能降低画质。",
			retryImageEdit: "重做本次修改",
			editFrom: "修改自 {source}；使用了 {count} 张参考图。",
			imageRequestUncertain: "服务可能仍在处理这次请求，重复提交可能额外消耗额度。",
			imageUnknownFailure: "图片请求失败。已隐藏服务端私有细节；请先检查所选图片和账户状态，再决定是否重试。",
			imageInputRecovery: "请先在对话中修正选图或修改要求，并明确使用本次上传的图片还是历史原图。原样重复这次请求无法解决该错误。",
			imageStorageRecovery: "请先检查本地存储和剩余空间，再决定是否重试。服务端可能已经处理了这次请求。",
			retryRequest: "重试上一张图片生成。",
			regenerateRequest: "再生成一张，保持上一张图片的提示词不变。",
			editRequest: "基于上一张图片继续修改。请先询问我需要修改什么，再生成新图片。",
			actionSending: "正在发送…",
			actionFailed: "无法发送后续请求。",
			failed: "图片生成失败",
			canceled: "图片生成已取消",
			canceledDetail: "本地等待已停止，请求可能仍在处理中。",
			unknownResult: "无法安全显示这次图片结果。",
			imagePreviewUnavailable: "原图已保存，但对话预览不可用。可以下载原图或基于此图继续修改，无需重新生图来取回它。",
			imageDetails: "图片详情",
			imageDetail: "{name}：{format} · {width} × {height} · {size}",
			originalImageDetail: "原图 {name}：{format} · {width} × {height} · {size}",
			previewImageDetail: "对话预览：{format} · {width} × {height} · {size}",
			download: "下载",
			downloadNamed: "下载 {name}",
			downloadOriginal: "下载原图",
			downloadOriginalNamed: "下载原图 {name}",
			downloadPreview: "下载预览图",
			downloadPreviewNamed: "下载预览图 {name}",
			downloading: "正在下载…",
			downloadFailed: "下载失败，重试",
			image: "生成的图片",
			open: "打开图片预览",
			openNamed: "打开 {name}",
			loading: "正在加载图片",
			loadFailed: "图片加载失败，重试",
			lightboxDialog: "图片预览",
			lightboxClose: "关闭图片预览",
			lightboxZoomIn: "放大",
			lightboxZoomOut: "缩小",
			lightboxReset: "适合窗口",
			routingNote: "这些设置绝不会改动默认模型。Codex 搜索启用期间会暂时接管整个 profile 的搜索路由。",
			settingsLoading: "正在加载插件设置…",
			settingsUnavailable: "此 dsh profile 无法使用插件设置。",
			settingsReadOnly: "此 profile 的插件设置为只读。",
			invalidSearchModel: "请输入搜索模型。",
			invalidSearchTokens: "搜索最大输出 Tokens 必须是正整数。",
			save: "保存更改",
			saving: "正在保存…",
			discard: "放弃更改",
			settingsSaved: "已保存",
			settingsSaveFailed: "无法保存设置。未保存的修改仍然保留，可以重试或放弃。",
			updateHeading: "Codex Connect 更新",
			compatibilityPluginUpdateTitle: "请先升级 Codex Connect",
			compatibilityPluginUpdateBody: "当前插件尚未通过该 DSH 版本的验证，但最新插件已经通过。请先升级插件，再升级 DSH。",
			compatibilityPluginSame: "Codex Connect：{version} · 已是最新",
			compatibilityPluginDifferent: "Codex Connect：当前 {current} · 最新 {latest}",
			compatibilityPluginCurrentOnly: "Codex Connect：当前 {current} · 无法取得最新版本",
			currentVersion: "当前版本：{version}",
			checkForUpdates: "检查更新",
			updateLastChecked: "上次检查：{time}",
			checkingForUpdates: "正在检查更新…",
			upToDate: "当前已经是最新可用版本（{version}）。",
			updateCheckUnavailable: "暂时无法取得更新信息，请稍后重新检查。",
			newVersionAvailable: "发现新版本：{version}",
			whatMatters: "这次更新对你有什么用",
			versionSummary: "当前版本 {current} · 相差 {count} 个已发布版本",
			versionSummaryUnknown: "当前版本 {current} · 暂时无法确定相差几个版本",
			versionsBehind: "你的当前版本落后 {count} 个已发布版本。",
			versionsBehindUnknown: "暂时无法确定这两个版本之间相差几个已发布版本。",
			noCuratedHighlights: "暂时没有整理好的用户功能摘要，可以打开完整技术说明查看发布内容。",
			updateHighlightTrustedOrigins: "局域网浏览器访问现在可以明确设置信任来源。",
			updateHighlightRuntimeCompatibility: "增加兼容性检查和诊断信息，方便确认当前 DSH 与 Node 版本是否受支持。",
			updateHighlightQuotaFastMode: "Composer 增加了按对话生效的 Fast Mode，以及 GPT 模型额度和重置时间提示。",
			updateHighlightDshRc7: "支持 DSH rc.7 的插件槽位，并提供更清楚的运行环境兼容性检查。",
			updateHighlightSearchStability: "改进搜索会话稳定性，重启后新写入的搜索记录仍能正常读取。",
			updateHighlightImageGeneration: "在 Codex Connect 设置中加入可选的 GPT Image 生图，并在对话里展示生成结果卡片。",
			updateHighlightOauthHistory: "增加更安全的会话历史迁移，并在账号需要重新登录时提供备用登录路径。",
			updateHighlightModelVisibility: "现在可以选择哪些 Codex 模型显示在模型选择菜单中。",
			updateHighlightProxyConnection: "增加可选的 Codex 代理检测，启用前需要明确确认，并始终保留直连回退入口。",
			updateHighlightModelsAccount: "在模型设置中增加 Openai-Codex 账户卡，用于授权、查看额度和打开共享插件设置。",
			updateHighlightContextBudget: "增加有范围限制的逐模型上下文预算设置；保存覆盖值前继续使用各模型的目录默认值。",
			updateHighlightAutoReviewProbe: "增加显式的合成探针，用于检查隐藏的 Codex 审批 reviewer 是否可用，但不会启用该能力。",
			updateHighlightAutoReview: "增加可选的 Codex 自动审查，用于符合条件的 Harness 审批；首次启用需确认告知，失败会回到人工审批，并支持一次完全相同的人工覆盖重试。",
			updateHighlightAstraCompatibility: "当已安装的上游模型目录尚未提供 GPT-6-Astra 时，补充该模型的兼容元数据。",
			updateHighlightMultiAccount: "增加多个 ChatGPT 账户的管理能力；开始或取消授权时会保留已有账户。",
			updateHighlightSearchRoute: "启用 Codex 搜索时，现在会选中整个 profile 的搜索路由；关闭时恢复此前的提供方。",
			updateHighlightImageModelHint: "增加可选的 profile 图片路由模型提示。该提示未经验证，服务端可能忽略或拒绝，也不保证返回指定模型。",
			viewTechnicalDetails: "查看完整技术说明",
			hideTechnicalDetails: "收起技术说明",
			technicalDetailsHeading: "技术变更",
			viewGithubLink: "查看 GitHub 链接",
			viewFullChangelog: "查看完整变更记录",
			viewReleaseNotes: "查看更新说明",
			hideReleaseNotes: "收起更新说明",
			releaseNotesUnavailable: "完整更新说明可在发布页面查看。",
			openReleasePage: "打开发布页面",
			copyForAgent: "复制给 Agent",
			agentPromptCopied: "Agent 提示已复制",
			agentPromptCopyFailed: "当前无法访问剪贴板，请手动复制上面的 Agent 提示。",
			agentUpgradePrompt: "请查看这个项目的已发布安装说明，先确认当前 DSH 是 Desktop 还是 Web，再为正确的 profile 准备兼容的插件升级。保留凭据和用户默认设置，不绕过版本检查，也不要另起一个 Host：{repository}",
			agentUpgradeHelp: "把下面这段简短请求发给你的 Agent。它会查看项目说明，自行判断合适的安装或更新方式。",
			agentUpgradeFinish: "Agent 报告完成后，回到这里重新检查实际安装版本。",
			upgradeStepsHeading: "如何升级",
			recheckAfterUpgrade: "已完成，重新检查",
			recheckingAfterUpgrade: "正在检查升级结果…",
			upgradeStillAvailable: "Host 仍报告插件版本 {version}。请先核对运行身份，再判断是否需要刷新或重启。",
			upgradeCheckSuccess: "Host 报告的插件版本已是最新发布版本。磁盘安装包和页面版本请在插件设置的“运行身份”中另行核对。",
			dismissUpdate: "稍后提醒"
		};
		// src/image-assets-contract.ts
		/** Same-origin endpoint serving one session-owned original generated image. */
		const OPENAI_CODEX_ORIGINAL_IMAGE_PATH = "/plugins/dsh-codex-connect/images/original";
		/** Opaque identifier format for one plugin-owned original image. */
		const OPENAI_CODEX_IMAGE_ASSET_ID_PATTERN = /^img_[0-9a-f]{32}$/u;
		function positiveSafeInteger$1(value) {
			return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
		}
		/** Decode session-log metadata without trusting an asset id, filename, or media type. */
		function decodeOpenAICodexOriginalImageRef(value) {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
			const candidate = value;
			if (typeof candidate.assetId !== "string" || !OPENAI_CODEX_IMAGE_ASSET_ID_PATTERN.test(candidate.assetId) || candidate.mediaType !== "image/png" && candidate.mediaType !== "image/jpeg" && candidate.mediaType !== "image/webp" || !positiveSafeInteger$1(candidate.width) || !positiveSafeInteger$1(candidate.height) || !positiveSafeInteger$1(candidate.bytes) || candidate.bytes > 50331648 || typeof candidate.name !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/u.test(candidate.name) || typeof candidate.sha256 !== "string" || !/^[0-9a-f]{64}$/u.test(candidate.sha256)) return void 0;
			return {
				assetId: candidate.assetId,
				mediaType: candidate.mediaType,
				width: candidate.width,
				height: candidate.height,
				bytes: candidate.bytes,
				name: candidate.name,
				sha256: candidate.sha256
			};
		}
		/** Build a same-origin URL without allowing either opaque id to become a path segment. */
		function openAICodexOriginalImageUrl(sessionId, assetId) {
			const query = new URLSearchParams({
				sessionId,
				assetId
			});
			return `${OPENAI_CODEX_ORIGINAL_IMAGE_PATH}?${query.toString()}`;
		}
		function imageInputObject(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value) ? value : void 0;
		}
		function positive(value) {
			return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
		}
		function identifier(value) {
			return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9:._-]{0,255}$/u.test(value);
		}
		function only(value, keys) {
			return Object.keys(value).every((key) => keys.includes(key));
		}
		/** Copy the exact published host reference vocabulary, including normalization metadata. */
		function decodeImageInputAttachment(value) {
			const ref = imageInputObject(value);
			if (ref === void 0 || !only(ref, [
				"attachmentId",
				"mediaType",
				"width",
				"height",
				"bytes",
				"name",
				"originalDimensions"
			]) || !identifier(ref.attachmentId) || ![
				"image/png",
				"image/jpeg",
				"image/webp"
			].includes(String(ref.mediaType)) || !positive(ref.width) || !positive(ref.height) || !positive(ref.bytes) || ref.name !== void 0 && (typeof ref.name !== "string" || ref.name.length < 1 || ref.name.length > 512)) return void 0;
			const dimensions = ref.originalDimensions === void 0 ? void 0 : imageInputObject(ref.originalDimensions);
			if (ref.originalDimensions !== void 0 && (dimensions === void 0 || !only(dimensions, ["width", "height"]) || !positive(dimensions.width) || !positive(dimensions.height))) return void 0;
			return {
				attachmentId: ref.attachmentId,
				mediaType: ref.mediaType,
				width: ref.width,
				height: ref.height,
				bytes: ref.bytes,
				...ref.name === void 0 ? {} : { name: ref.name },
				...dimensions === void 0 ? {} : { originalDimensions: {
					width: dimensions.width,
					height: dimensions.height
				} }
			};
		}
		/** Exactly one selector; a guessed ID or caller-provided metadata is not an authorization proof. */
		function decodeImageInputRef(value) {
			const ref = imageInputObject(value);
			if (ref === void 0) return void 0;
			if (typeof ref.assetId === "string" && OPENAI_CODEX_IMAGE_ASSET_ID_PATTERN.test(ref.assetId) && only(ref, ["assetId"])) return { assetId: ref.assetId };
			const preview = ref.usePreview === true ? { usePreview: true } : {};
			if (ref.usePreview !== void 0 && ref.usePreview !== true) return void 0;
			if (identifier(ref.attachmentId) && only(ref, ["attachmentId", "usePreview"])) return {
				attachmentId: ref.attachmentId,
				...preview
			};
			const attachment = decodeImageInputAttachment(ref.attachment);
			if (attachment !== void 0 && only(ref, ["attachment", "usePreview"])) return {
				attachment,
				...preview
			};
		}
		function decodeImageEditSources(value) {
			const candidate = imageInputObject(value);
			if (candidate === void 0 || !only(candidate, ["target", "references"])) return void 0;
			const target = decodeImageInputRef(candidate.target);
			if (target === void 0 || !Array.isArray(candidate.references) || candidate.references.length >= 5) return void 0;
			const references = [];
			for (const item of candidate.references) {
				const ref = imageInputObject(item);
				if (ref === void 0 || !only(ref, ["image", "purpose"]) || typeof ref.purpose !== "string" || ref.purpose.trim().length === 0 || ref.purpose.length > 512) return void 0;
				const image = decodeImageInputRef(ref.image);
				if (image === void 0) return void 0;
				references.push({
					image,
					purpose: ref.purpose.trim()
				});
			}
			return {
				target,
				references
			};
		}
		/** Preserve prompt-only calls; edit intent can never degrade to generation on invalid inputs. */
		function decodeImageToolRequest(value) {
			const request = imageInputObject(value);
			if (request === void 0 || typeof request.prompt !== "string") return void 0;
			const prompt = request.prompt.trim();
			if (prompt.length < 1 || prompt.length > 32e3) return void 0;
			if ((request.operation === void 0 || request.operation === "generate") && only(request, ["prompt", "operation"])) return {
				operation: "generate",
				prompt
			};
			if (request.operation !== "edit" || !only(request, [
				"operation",
				"prompt",
				"target",
				"references"
			])) return void 0;
			const edit = decodeImageEditSources({
				target: request.target,
				references: request.references === void 0 ? [] : request.references
			});
			return edit === void 0 ? void 0 : {
				operation: "edit",
				prompt,
				edit
			};
		}
		const IMAGE_INPUT_SCHEMA = {
			type: "object",
			additionalProperties: false,
			description: "Select exactly one: assetId for an original result, attachmentId from this session, or a complete attachment reference. For uploaded copies, including first/second attached image, copy the complete attachment reference from the adjacent handle line. A bare attachmentId shared with a generated result is ambiguous; assetId explicitly selects a stored original. usePreview=true is only for an explicitly chosen lower-resolution preview.",
			properties: {
				assetId: { type: "string" },
				attachmentId: { type: "string" },
				attachment: {
					type: "object",
					additionalProperties: false,
					properties: {
						attachmentId: {
							type: "string",
							required: true
						},
						mediaType: {
							type: "string",
							required: true,
							enum: [
								"image/png",
								"image/jpeg",
								"image/webp"
							]
						},
						width: {
							type: "integer",
							required: true
						},
						height: {
							type: "integer",
							required: true
						},
						bytes: {
							type: "integer",
							required: true
						},
						name: { type: "string" },
						originalDimensions: {
							type: "object",
							additionalProperties: false,
							properties: {
								width: {
									type: "integer",
									required: true
								},
								height: {
									type: "integer",
									required: true
								}
							}
						}
					}
				},
				usePreview: { type: "boolean" }
			}
		};
		const IMAGE_REFERENCES_SCHEMA = {
			type: "array",
			description: "Reference images only, kept in the same order the user specified; never place the edit target here.",
			items: {
				type: "object",
				additionalProperties: false,
				properties: {
					image: {
						...IMAGE_INPUT_SCHEMA,
						required: true
					},
					purpose: {
						type: "string",
						required: true,
						description: "What to borrow, such as colors or texture, without replacing the target."
					}
				}
			}
		};
		({ ...IMAGE_INPUT_SCHEMA }), { ...IMAGE_REFERENCES_SCHEMA };
		// src/image-presentation.ts
		/** Stable metadata marker for generated image result views. */
		const IMAGE_PRESENTATION_KIND = "codex-connect-images";
		const IMAGE_EDIT_RESULT_PREFIX = "codex-connect-image-result-v2:";
		/** Original-only recovery when preview persistence failed, including nested PTC results. */
		const IMAGE_RECOVERY_RESULT_PREFIX = "codex-connect-image-result-v3:";
		function positiveSafeInteger(value) {
			return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
		}
		function mediaType(value) {
			return value === "image/png" || value === "image/jpeg" || value === "image/webp";
		}
		function imageRef(value) {
			if (typeof value !== "object" || value === null) return void 0;
			const candidate = value;
			if (typeof candidate.attachmentId !== "string" || candidate.attachmentId.length === 0 || !mediaType(candidate.mediaType) || !positiveSafeInteger(candidate.bytes) || !positiveSafeInteger(candidate.width) || !positiveSafeInteger(candidate.height) || candidate.name !== void 0 && (typeof candidate.name !== "string" || candidate.name.length === 0)) return void 0;
			return {
				attachmentId: candidate.attachmentId,
				mediaType: candidate.mediaType,
				bytes: candidate.bytes,
				width: candidate.width,
				height: candidate.height,
				...candidate.name === void 0 ? {} : { name: candidate.name }
			};
		}
		/** Decode durable tool-result metadata without trusting arbitrary session JSON. */
		function decodeImagePresentationMeta(value) {
			if (typeof value !== "object" || value === null) return void 0;
			const candidate = value;
			if (candidate.kind !== "codex-connect-images" || typeof candidate.prompt !== "string" || candidate.prompt.length < 1 || candidate.prompt.length > 32e3 || !Array.isArray(candidate.images) || candidate.images.length < 1 || candidate.images.length > 4) return void 0;
			if (candidate.schemaVersion === void 0) {
				const previews = candidate.images.map(imageRef);
				if (previews.some((image) => image === void 0)) return void 0;
				return {
					kind: IMAGE_PRESENTATION_KIND,
					schemaVersion: 1,
					prompt: candidate.prompt,
					images: previews.map((preview) => ({ preview }))
				};
			}
			if (candidate.schemaVersion !== 1 && candidate.schemaVersion !== 2 && candidate.schemaVersion !== 3) return void 0;
			const editing = candidate.schemaVersion === 2 || candidate.schemaVersion === 3 && candidate.operation === "edit";
			const edit = editing ? decodeImageEditSources(candidate.edit) : void 0;
			if (editing && (candidate.operation !== "edit" || edit === void 0)) return void 0;
			if (candidate.schemaVersion === 3 && !editing && (candidate.operation !== void 0 || candidate.edit !== void 0)) return void 0;
			const images = [];
			for (const value of candidate.images) {
				if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
				const entry = value;
				const preview = imageRef(entry.preview);
				const original = decodeOpenAICodexOriginalImageRef(entry.original);
				if (original === void 0) return void 0;
				if (candidate.schemaVersion === 3) {
					if (entry.preview !== void 0 || entry.previewStatus !== "unavailable") return void 0;
					images.push({
						original,
						previewStatus: "unavailable"
					});
				} else {
					if (preview === void 0 || entry.previewStatus !== void 0) return void 0;
					images.push({
						preview,
						original
					});
				}
			}
			return {
				kind: IMAGE_PRESENTATION_KIND,
				schemaVersion: candidate.schemaVersion,
				prompt: candidate.prompt,
				images,
				...edit === void 0 ? {} : {
					operation: "edit",
					edit
				}
			};
		}
		/** Recover PTC results without interpreting arbitrary prose or granting asset access. */
		function decodeImageResultContent(content, prompt) {
			if (prompt.length < 1 || prompt.length > 32e3) return void 0;
			const previews = [];
			const envelopes = [];
			for (const value of content) {
				if (typeof value !== "object" || value === null) continue;
				const block = value;
				if (block.type === "image") {
					const ref = imageRef(block.attachment);
					if (ref === void 0) return void 0;
					previews.push(ref);
				}
				if (block.type === "text" && typeof block.text === "string" && (block.text.startsWith("codex-connect-image-result-v1:") || block.text.startsWith("codex-connect-image-result-v2:") || block.text.startsWith("codex-connect-image-result-v3:"))) envelopes.push(block.text);
			}
			if (previews.length > 4 || envelopes.length > 1) return void 0;
			const envelope = envelopes[0];
			if (envelope !== void 0) {
				const recovery = envelope.startsWith(IMAGE_RECOVERY_RESULT_PREFIX);
				if (envelope.length > (envelope.startsWith("codex-connect-image-result-v2:") || recovery ? 256e3 : 16e3)) return void 0;
				try {
					const isEdit = envelope.startsWith(IMAGE_EDIT_RESULT_PREFIX);
					const payload = JSON.parse(envelope.slice(recovery ? 30 : isEdit ? 30 : 30));
					const decoded = decodeImagePresentationMeta(isEdit || recovery ? payload : {
						kind: IMAGE_PRESENTATION_KIND,
						schemaVersion: 1,
						prompt,
						images: payload
					});
					if (recovery) return decoded?.schemaVersion === 3 && decoded.prompt === prompt && previews.length === 0 ? decoded : void 0;
					if (decoded === void 0 || decoded.schemaVersion === 3 || decoded.prompt !== prompt || decoded.images.length !== previews.length || decoded.images.some((image, index) => JSON.stringify(image.preview) !== JSON.stringify(previews[index]))) return void 0;
					return decoded;
				} catch {
					return;
				}
			}
			if (previews.length < 1) return void 0;
			return {
				kind: IMAGE_PRESENTATION_KIND,
				schemaVersion: 1,
				prompt,
				images: previews.map((preview) => ({ preview }))
			};
		}
		// src/client/image-result-presentation.ts
		const IMAGE_TOOL = "codex_connect_image_generate";
		function promptFromArgs(raw) {
			try {
				const value = JSON.parse(raw);
				if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
				const prompt = value.prompt;
				if (typeof prompt !== "string") return void 0;
				const trimmed = prompt.trim();
				return trimmed.length > 0 && trimmed.length <= 32e3 ? trimmed : void 0;
			} catch {
				return;
			}
		}
		/** Return the bounded prompt that belongs to this image Tool row. */
		function promptForImageToolBlock(block) {
			if (!("kind" in block)) return block.phase === "start" ? promptFromArgs(block.argsRaw) : void 0;
			const decoded = decodeImagePresentationMeta(block.meta);
			if (decoded !== void 0) return decoded.prompt;
			return block.call === null ? void 0 : promptFromArgs(block.call.argsRaw);
		}
		/** Recover the exact operation and selections for an explicit user retry. */
		function imageRequestForToolBlock(block) {
			const raw = !("kind" in block) ? block.phase === "start" ? block.argsRaw : void 0 : block.call?.argsRaw;
			if (raw !== void 0) try {
				return decodeImageToolRequest(JSON.parse(raw));
			} catch {
				return;
			}
			if (!("kind" in block) || block.isError) return void 0;
			const decoded = imagePresentationForResult(block);
			if (decoded === void 0) return void 0;
			return decoded.edit === void 0 ? {
				operation: "generate",
				prompt: decoded.prompt
			} : {
				operation: "edit",
				prompt: decoded.prompt,
				edit: decoded.edit
			};
		}
		/** Host-supported text submission with explicit source handles, not forged attachment admission. */
		function imageRequestFollowUp(request) {
			if (request.operation === "generate") return request.prompt;
			const args = {
				operation: "edit",
				prompt: request.prompt,
				target: request.edit.target,
				references: request.edit.references
			};
			return `Edit the explicitly selected image in this conversation using codex_connect_image_generate. Use these exact inputs; if unavailable, report the problem rather than generating a replacement.\n${JSON.stringify(args)}`;
		}
		/** Only a successful image Tool result can enter the visible answer gallery. */
		function imagePresentationForResult(block) {
			if (block.isError || block.call !== null && block.call.name !== IMAGE_TOOL) return void 0;
			if (block.meta !== void 0) return decodeImagePresentationMeta(block.meta);
			const prompt = promptForImageToolBlock(block);
			return prompt === void 0 ? void 0 : decodeImageResultContent(block.content, prompt);
		}
		// src/image-error-contract.ts
		/** Node-free, fixed public image failures. Unknown provider/host text is never rendered. */
		const IMAGE_INPUT_FAILURE_REASONS = [
			"shorten the instructions or reference descriptions.",
			"requires valid, bounded image selections.",
			"requires the current session and its image history.",
			"requires complete host image limits.",
			"too many inputs for this deployment.",
			"is unavailable in this session. Select or attach the image again.",
			"is unavailable or does not match a reference in this session. Select or attach the image again.",
			"identifies both an upload and a generated result. Select the uploaded attachment explicitly or choose an exact original image.",
			"matches several original results. Select one exact original image.",
			"only a preview is available. Explicitly choose that preview or attach an original.",
			"has unsupported attachment metadata.",
			"exceeds this deployment's image limits or uses an unsupported format.",
			"exceeds this deployment's total input limit.",
			"the original is unavailable or failed integrity checks; no preview was substituted.",
			"the stored bytes do not match the image reference.",
			"cannot be read or validated. No image request was sent.",
			"is required."
		];
		function imageInputFailureMessage(label, reason) {
			return `${label}: ${reason}`;
		}
		const TRANSPORT_MESSAGES = {
			OPENAI_CODEX_SIGNED_OUT: "Sign in to OpenAI Codex before generating images.",
			OPENAI_CODEX_REAUTH_REQUIRED: "Renew OpenAI Codex authorization before generating images.",
			OPENAI_CODEX_RATE_LIMITED: "Image generation is temporarily unavailable. Try again later.",
			OPENAI_CODEX_TIMEOUT: "Image generation timed out. The request may still be processing.",
			OPENAI_CODEX_CANCELED: "Image generation was canceled. The request may still be processing.",
			OPENAI_CODEX_NETWORK_ERROR: "The image generation request lost its network connection. The request may still be processing.",
			OPENAI_CODEX_UPSTREAM_REJECTED: "The image generation request was rejected.",
			OPENAI_CODEX_UPSTREAM_UNAVAILABLE: "Image generation is temporarily unavailable.",
			OPENAI_CODEX_RESPONSE_TOO_LARGE: "The image generation response exceeded the safe size limit.",
			OPENAI_CODEX_MALFORMED_RESPONSE: "The image generation response was unreadable."
		};
		const UNKNOWN_TRANSPORT_MESSAGE = "Image generation failed without exposing private response details.";
		const failures = /* @__PURE__ */ new Map();
		function register(message, retryable, recovery) {
			for (const prefix of ["", "Error: "]) {
				const text = prefix + message;
				failures.set(text, {
					message: text,
					retryable,
					...recovery === void 0 ? {} : { recovery }
				});
			}
		}
		for (const label of [
			"Edit instructions",
			"Image editing",
			"Image batch",
			"Target image",
			"Reference image 1",
			"Reference image 2",
			"Reference image 3",
			"Reference image 4"
		]) for (const reason of IMAGE_INPUT_FAILURE_REASONS) register(imageInputFailureMessage(label, reason), false, "input");
		for (const [code, message] of Object.entries(TRANSPORT_MESSAGES)) {
			const account = code === "OPENAI_CODEX_SIGNED_OUT" || code === "OPENAI_CODEX_REAUTH_REQUIRED";
			register(message, !account, account ? "account" : void 0);
		}
		register(UNKNOWN_TRANSPORT_MESSAGE, true);
		register("Invalid image request. Editing requires operation=edit, one explicit target and valid references; no generation was attempted.", false, "input");
		register("This Codex Connect transport does not support editing. No generation was attempted.", false, "input");
		register("The Codex Connect image transport is unavailable.", false, "input");
		register("The generated images failed host validation.", false);
		for (const message of [
			"The generated original images could not be saved.",
			"The generated images could not be saved; no attachment references were returned.",
			"The image stores returned an incomplete image batch."
		]) register(message, false, "storage");
		/** Match complete fixed strings, not prefixes or arbitrary text that merely looks safe. */
		function safeImageFailure(content) {
			for (const block of content.slice(0, 8)) {
				if (typeof block !== "object" || block === null) continue;
				const value = block;
				if (value.type !== "text" || typeof value.text !== "string" || value.text.length > 1500) continue;
				const safe = failures.get(value.text);
				if (safe !== void 0) return { ...safe };
			}
		}
		// src/client/CodexImageGallery.tsx
		/** Self-contained result-image gallery for the tool-call view.
		*
		* DSH keeps the attachment package's React atoms behind its
		* conversation slots. A tool-call view cannot render those slots, so this
		* gallery owns only the durable-image presentation it needs and receives all
		* stateful work through props.
		*/
		const galleryStyle = {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "flex-start",
			gap: 8
		};
		const imageFrameStyle = {
			display: "grid",
			placeItems: "center",
			padding: 0,
			overflow: "hidden",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-base)",
			color: "var(--dsw-alias-label-secondary)",
			cursor: "pointer"
		};
		const loadingStyle = {
			padding: 10,
			fontSize: 12
		};
		const errorStyle = {
			minHeight: 32,
			padding: "6px 10px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 7,
			background: "transparent",
			color: "var(--dsw-alias-label-secondary)",
			cursor: "pointer"
		};
		const lightboxStyle = {
			position: "relative",
			width: "100%",
			height: "92vh",
			minWidth: 0,
			minHeight: 0,
			overflow: "hidden",
			background: "var(--dsw-alias-bg-base, #111)"
		};
		const lightboxViewportStyle = {
			width: "100%",
			height: "100%",
			overflow: "auto",
			touchAction: "none",
			overscrollBehavior: "contain"
		};
		const lightboxImageStyle = {
			display: "block",
			width: "100%",
			height: "100%",
			objectFit: "contain",
			userSelect: "none",
			pointerEvents: "none"
		};
		const lightboxControlsStyle = {
			position: "absolute",
			top: 8,
			left: 8,
			zIndex: 1,
			display: "flex",
			alignItems: "center",
			gap: 6,
			padding: 4,
			borderRadius: 9,
			background: "rgba(0,0,0,0.55)",
			color: "#fff"
		};
		const lightboxButtonStyle = {
			minWidth: 32,
			height: 32,
			padding: "0 8px",
			border: "1px solid rgba(255,255,255,0.35)",
			borderRadius: 7,
			background: "rgba(0,0,0,0.35)",
			color: "#fff",
			font: "inherit",
			cursor: "pointer"
		};
		const closeStyle = {
			...lightboxButtonStyle,
			position: "absolute",
			top: 8,
			right: 8,
			zIndex: 1,
			width: 32,
			padding: 0
		};
		const MIN_ZOOM = 1;
		const MAX_ZOOM = 4;
		const ZOOM_STEP = .5;
		function singleFit(attachment) {
			const natural = attachment.width / attachment.height;
			const ratio = Math.min(4, Math.max(.25, natural));
			const box = ratio >= 1 ? {
				width: 240,
				height: 240 / ratio
			} : {
				width: 240 * ratio,
				height: 240
			};
			const scale = Math.min(1, attachment.width / box.width, attachment.height / box.height);
			return {
				width: Math.max(1, Math.round(box.width * scale)),
				height: Math.max(1, Math.round(box.height * scale)),
				objectPosition: natural < .25 ? "center top" : natural > 4 ? "left center" : "center"
			};
		}
		function CodexImageLightbox({ src, alt, labels, opener, onClose }) {
			const lightbox = (0, react.useRef)(null);
			const closeButton = (0, react.useRef)(null);
			const viewport = (0, react.useRef)(null);
			const dragStart = (0, react.useRef)(null);
			const [zoom, setZoom] = (0, react.useState)(MIN_ZOOM);
			const [dragging, setDragging] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				closeButton.current?.focus();
				return () => {
					opener?.focus();
				};
			}, [opener]);
			(0, react.useLayoutEffect)(() => {
				const dialog = lightbox.current?.closest("[role=\"dialog\"]");
				if (dialog === null || dialog === void 0) return;
				const previousWidth = dialog.style.width;
				const previousMaxWidth = dialog.style.maxWidth;
				dialog.style.width = "96vw";
				dialog.style.maxWidth = "1200px";
				return () => {
					dialog.style.width = previousWidth;
					dialog.style.maxWidth = previousMaxWidth;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (zoom !== MIN_ZOOM || viewport.current === null) return;
				viewport.current.scrollLeft = 0;
				viewport.current.scrollTop = 0;
			}, [zoom]);
			const beginDrag = (event) => {
				if (zoom === MIN_ZOOM || event.button !== 0) return;
				dragStart.current = {
					pointerId: event.pointerId,
					clientX: event.clientX,
					clientY: event.clientY,
					scrollLeft: event.currentTarget.scrollLeft,
					scrollTop: event.currentTarget.scrollTop
				};
				event.currentTarget.setPointerCapture?.(event.pointerId);
				setDragging(true);
			};
			const drag = (event) => {
				const start = dragStart.current;
				if (start === null || start.pointerId !== event.pointerId) return;
				event.currentTarget.scrollLeft = start.scrollLeft - (event.clientX - start.clientX);
				event.currentTarget.scrollTop = start.scrollTop - (event.clientY - start.clientY);
				event.preventDefault();
			};
			const endDrag = (event) => {
				if (dragStart.current?.pointerId !== event.pointerId) return;
				dragStart.current = null;
				if (event.currentTarget.hasPointerCapture?.(event.pointerId) === true) event.currentTarget.releasePointerCapture(event.pointerId);
				setDragging(false);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				onClose,
				title: labels.dialog,
				headless: true,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: lightbox,
					style: lightboxStyle,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: lightboxControlsStyle,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": labels.zoomOut,
									title: labels.zoomOut,
									style: lightboxButtonStyle,
									disabled: zoom === MIN_ZOOM,
									onClick: () => {
										setZoom((value) => Math.max(MIN_ZOOM, value - ZOOM_STEP));
									},
									children: "−"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [Math.round(zoom * 100), "%"] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": labels.zoomIn,
									title: labels.zoomIn,
									style: lightboxButtonStyle,
									disabled: zoom === MAX_ZOOM,
									onClick: () => {
										setZoom((value) => Math.min(MAX_ZOOM, value + ZOOM_STEP));
									},
									children: "+"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": labels.reset,
									title: labels.reset,
									style: lightboxButtonStyle,
									disabled: zoom === MIN_ZOOM,
									onClick: () => {
										setZoom(MIN_ZOOM);
									},
									children: labels.reset
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							ref: closeButton,
							type: "button",
							"aria-label": labels.close,
							title: labels.close,
							style: closeStyle,
							onClick: onClose,
							children: "×"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							ref: viewport,
							"data-testid": "codex-image-lightbox-viewport",
							"data-zoom": String(zoom),
							style: {
								...lightboxViewportStyle,
								cursor: zoom === MIN_ZOOM ? "default" : dragging ? "grabbing" : "grab"
							},
							onPointerDown: beginDrag,
							onPointerMove: drag,
							onPointerUp: endDrag,
							onPointerCancel: endDrag,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									width: `${zoom * 100}%`,
									height: `${zoom * 100}%`
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
									src,
									alt,
									draggable: false,
									style: lightboxImageStyle
								})
							})
						})
					]
				})
			});
		}
		function CodexMessageImage({ attachment, load, variant, labels }) {
			const [src, setSrc] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(false);
			const [open, setOpen] = (0, react.useState)(false);
			const [attempt, setAttempt] = (0, react.useState)(0);
			const opener = (0, react.useRef)(null);
			const retry = (0, react.useCallback)(() => {
				setAttempt((value) => value + 1);
			}, []);
			const closeLightbox = (0, react.useCallback)(() => {
				setOpen(false);
			}, []);
			const fit = (0, react.useMemo)(() => variant === "single" ? singleFit(attachment) : void 0, [
				attachment.attachmentId,
				attachment.height,
				attachment.width,
				variant
			]);
			(0, react.useEffect)(() => {
				let live = true;
				setError(false);
				setSrc(null);
				load(attachment).then((url) => {
					if (live) setSrc(url);
				}).catch(() => {
					if (live) setError(true);
				});
				return () => {
					live = false;
				};
			}, [
				attachment.attachmentId,
				attachment.bytes,
				attachment.height,
				attachment.mediaType,
				attachment.name,
				attachment.width,
				attempt,
				load
			]);
			const label = attachment.name ?? labels.image;
			if (error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: errorStyle,
				"data-variant": variant,
				onClick: retry,
				children: labels.loadFailed
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				ref: opener,
				style: fit === void 0 ? {
					...imageFrameStyle,
					width: 64,
					height: 64
				} : {
					...imageFrameStyle,
					width: fit.width,
					height: fit.height
				},
				"data-variant": variant,
				title: labels.open,
				"aria-label": labels.openNamed(label),
				onClick: () => {
					if (src !== null) setOpen(true);
				},
				children: src === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: loadingStyle,
					children: labels.loading
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
					src,
					alt: label,
					style: {
						display: "block",
						width: "100%",
						height: "100%",
						objectFit: "cover",
						objectPosition: fit?.objectPosition
					}
				})
			}), open && src !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexImageLightbox, {
				src,
				alt: label,
				labels: labels.lightbox,
				opener: opener.current,
				onClose: closeLightbox
			}) : null] });
		}
		/** Render durable generated images without relying on rc.2 private React atoms. */
		function CodexImageGallery({ images, load, align, labels }) {
			if (images.length === 0) return null;
			const variant = images.length === 1 ? "single" : "tile";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				"data-testid": "codex-image-gallery",
				"data-align": align,
				style: {
					...galleryStyle,
					justifyContent: align === "end" ? "flex-end" : "flex-start"
				},
				children: images.map((image, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexMessageImage, {
					...image,
					load,
					variant,
					labels
				}, `${image.attachment.attachmentId}:${index}`))
			});
		}
		// src/client/CodexImageToolView.tsx
		/** Native browser view for Codex image-generation tool results. */
		const shell = {
			containerType: "inline-size",
			padding: 12,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-module-platform)",
			color: "var(--dsw-alias-label-primary)"
		};
		const header = {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 12
		};
		const detail = {
			color: "var(--dsw-alias-label-tertiary)",
			fontSize: 13,
			lineHeight: "18px"
		};
		const progress = {
			width: "100%",
			height: 4,
			accentColor: "var(--dsw-alias-brand-primary)"
		};
		const action = {
			justifySelf: "start",
			minHeight: 28,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 7,
			padding: "3px 10px",
			background: "transparent",
			color: "var(--dsw-alias-label-primary)",
			font: "inherit",
			cursor: "pointer"
		};
		const actionRow = {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: 8
		};
		const promptText = {
			boxSizing: "border-box",
			width: "100%",
			maxHeight: 96,
			margin: 0,
			overflowY: "auto",
			padding: "10px 42px 10px 12px",
			color: "var(--dsw-alias-label-secondary)",
			fontFamily: "var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
			fontSize: 12,
			lineHeight: "18px",
			whiteSpace: "pre-wrap",
			overflowWrap: "anywhere",
			userSelect: "text"
		};
		const layoutStyle = {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "flex-start",
			gap: 14,
			minWidth: 0
		};
		const visualStyle = {
			display: "grid",
			alignContent: "start",
			flex: "1 1 240px",
			maxWidth: 320,
			gap: 10,
			minWidth: 0
		};
		const sideStyle = {
			display: "grid",
			alignContent: "start",
			flex: "2 1 280px",
			gap: 10,
			minWidth: 0
		};
		const promptPanelStyle = {
			display: "grid",
			alignContent: "start",
			gap: 10,
			minWidth: 0
		};
		const promptLabelStyle = {
			fontSize: 13,
			fontWeight: 600,
			lineHeight: "18px",
			color: "var(--dsw-alias-label-primary)"
		};
		const promptBlockStyle = {
			position: "relative",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			background: "var(--dsw-alias-bg-base)"
		};
		const copyButtonStyle = {
			position: "absolute",
			zIndex: 1,
			top: 7,
			right: 7,
			display: "grid",
			placeItems: "center",
			width: 28,
			height: 28,
			padding: 0,
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 7,
			color: "var(--dsw-alias-label-secondary)",
			background: "var(--dsw-alias-bg-layer-1)",
			cursor: "pointer",
			transition: "opacity 120ms ease"
		};
		const tooltipStyle = {
			position: "absolute",
			zIndex: 100,
			top: -8,
			right: 0,
			transform: "translateY(-100%)",
			width: "max-content",
			maxWidth: "min(260px, 50vw)",
			padding: "3px 7px",
			borderRadius: 8,
			background: "var(--dsw-alias-tooltip-bg)",
			color: "var(--dsw-static-neutral-bluish-00)",
			fontSize: 13,
			lineHeight: "20px",
			whiteSpace: "pre-line",
			overflowWrap: "break-word",
			pointerEvents: "none"
		};
		const visuallyHidden = {
			position: "absolute",
			width: 1,
			height: 1,
			padding: 0,
			margin: -1,
			overflow: "hidden",
			clip: "rect(0 0 0 0)",
			whiteSpace: "nowrap",
			border: 0
		};
		function contentText(content) {
			for (const block of content) if (typeof block === "object" && block !== null && block.type === "text" && typeof block.text === "string") return block.text;
		}
		function imageActionsEnabled(scope) {
			return scope === void 0 || scope.getSnapshot().value?.enableImageGeneration === true;
		}
		function useImageActionsEnabled(scope) {
			const source = (0, react.useMemo)(() => ({
				subscribe: (listener) => scope?.subscribe(listener) ?? (() => {}),
				getSnapshot: () => imageActionsEnabled(scope)
			}), [scope]);
			return (0, react.useSyncExternalStore)(source.subscribe, source.getSnapshot, source.getSnapshot);
		}
		function useSessionActions(sessionId, sessions, configScope) {
			const [pending, setPending] = (0, react.useState)(null);
			const pendingRef = (0, react.useRef)(false);
			const [failed, setFailed] = (0, react.useState)(false);
			const alive = (0, react.useRef)(true);
			const activeSession = (0, react.useRef)(sessionId);
			activeSession.current = sessionId;
			(0, react.useEffect)(() => {
				alive.current = true;
				return () => {
					alive.current = false;
				};
			}, []);
			const run = (0, react.useCallback)(async (actionName, content) => {
				if (pendingRef.current || actionName === "follow-up" && !imageActionsEnabled(configScope)) return false;
				const binding = sessions.binding(sessionId);
				if (binding === void 0) {
					setFailed(true);
					return false;
				}
				pendingRef.current = true;
				setFailed(false);
				setPending(actionName);
				try {
					const accepted = (actionName === "cancel" ? await binding.session.cancel() : await binding.session.prompt(content ?? [], "queue")).ok;
					if (alive.current) {
						setPending(null);
						setFailed(activeSession.current === sessionId && !accepted);
					}
					return accepted && alive.current && activeSession.current === sessionId;
				} catch {
					if (alive.current) {
						setPending(null);
						setFailed(activeSession.current === sessionId);
					}
					return false;
				} finally {
					pendingRef.current = false;
				}
			}, [
				sessionId,
				sessions,
				configScope
			]);
			return {
				pending,
				failed,
				cancel: (0, react.useCallback)(() => run("cancel"), [run]),
				followUp: (0, react.useCallback)((text) => run("follow-up", [{
					type: "text",
					text
				}]), [run])
			};
		}
		function ActionError({ visible, t }) {
			return visible ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				style: detail,
				children: t("actionFailed")
			}) : null;
		}
		function triggerDownload(url, name) {
			const anchor = document.createElement("a");
			anchor.href = url;
			anchor.download = name;
			anchor.rel = "noopener";
			document.body.append(anchor);
			try {
				anchor.click();
			} finally {
				anchor.remove();
			}
		}
		function DownloadButton({ label, onDownload, t }) {
			const [state, setState] = (0, react.useState)("idle");
			const alive = (0, react.useRef)(true);
			const request = (0, react.useRef)(void 0);
			(0, react.useEffect)(() => {
				alive.current = true;
				return () => {
					alive.current = false;
					request.current?.abort();
				};
			}, []);
			async function download() {
				if (request.current !== void 0) return;
				const controller = new AbortController();
				request.current = controller;
				setState("pending");
				try {
					await onDownload(controller.signal);
					if (alive.current && !controller.signal.aborted) setState("idle");
				} catch {
					if (alive.current && !controller.signal.aborted) setState("failed");
				} finally {
					if (request.current === controller) request.current = void 0;
				}
			}
			const status = state === "pending" ? t("downloading") : state === "failed" ? t("downloadFailed") : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				style: action,
				disabled: state === "pending",
				"aria-busy": state === "pending",
				"data-download-state": state,
				onClick: () => {
					download();
				},
				children: status ?? label
			}), status === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				role: "status",
				"aria-live": "polite",
				style: visuallyHidden,
				children: status
			})] });
		}
		async function readOriginalBlob(sessionId, original, signal) {
			const { value: blob } = await requestBody(openAICodexOriginalImageUrl(sessionId, original.assetId), {
				method: "GET",
				headers: { accept: original.mediaType },
				credentials: "same-origin",
				...signal === void 0 ? {} : { signal }
			}, async (response) => {
				if (!response.ok) throw new Error("Original image download failed");
				return response.blob();
			});
			if (blob.size !== original.bytes) throw new Error("Original image download was incomplete");
			return blob;
		}
		async function downloadOriginal(sessionId, original, signal) {
			const blob = await readOriginalBlob(sessionId, original, signal);
			if (signal.aborted) throw signal.reason;
			const url = URL.createObjectURL(blob);
			try {
				triggerDownload(url, original.name);
			} finally {
				URL.revokeObjectURL(url);
			}
		}
		function PromptPanel({ prompt, t }) {
			const [copyState, setCopyState] = (0, react.useState)("idle");
			const [hovered, setHovered] = (0, react.useState)(false);
			const [focused, setFocused] = (0, react.useState)(false);
			const [hoverless, setHoverless] = (0, react.useState)(false);
			const [tooltipVisible, setTooltipVisible] = (0, react.useState)(false);
			const tooltipId = (0, react.useId)();
			(0, react.useEffect)(() => {
				if (copyState === "idle") return;
				const timer = window.setTimeout(() => {
					setCopyState("idle");
				}, 2e3);
				return () => {
					window.clearTimeout(timer);
				};
			}, [copyState]);
			(0, react.useEffect)(() => {
				if (typeof window.matchMedia !== "function") return;
				const query = window.matchMedia("(hover: none)");
				const update = () => {
					setHoverless(query.matches);
				};
				update();
				query.addEventListener("change", update);
				return () => {
					query.removeEventListener("change", update);
				};
			}, []);
			async function copy() {
				setCopyState(await (0, _deepseek_ai_dsh_client_ui_primitives.writeClipboard)(prompt) ? "copied" : "failed");
			}
			const copyLabel = copyState === "copied" ? t("promptCopied") : copyState === "failed" ? t("promptCopyFailed") : t("copyPrompt");
			const showCopy = hovered || focused || hoverless || copyState !== "idle";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: promptPanelStyle,
				"aria-label": t("promptLabel"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
						style: promptLabelStyle,
						children: t("promptLabel")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: promptBlockStyle,
						onMouseEnter: () => {
							setHovered(true);
						},
						onMouseLeave: () => {
							setHovered(false);
						},
						onFocusCapture: () => {
							setFocused(true);
						},
						onBlurCapture: () => {
							setFocused(false);
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: {
									...copyButtonStyle,
									opacity: showCopy ? 1 : 0
								},
								"aria-label": copyLabel,
								"aria-describedby": tooltipVisible ? tooltipId : void 0,
								"data-copy-state": copyState,
								onMouseEnter: () => {
									setTooltipVisible(true);
								},
								onMouseLeave: () => {
									setTooltipVisible(false);
								},
								onFocus: () => {
									setTooltipVisible(true);
								},
								onBlur: () => {
									setTooltipVisible(false);
								},
								onClick: () => {
									copy();
								},
								children: copyState === "copied" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, { size: 16 }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 16 })
							}),
							tooltipVisible ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								id: tooltipId,
								role: "tooltip",
								style: tooltipStyle,
								children: copyLabel
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
								style: promptText,
								tabIndex: 0,
								children: prompt
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "status",
						"aria-live": "polite",
						style: {
							position: "absolute",
							width: 1,
							height: 1,
							overflow: "hidden",
							clipPath: "inset(50%)"
						},
						children: copyState === "idle" ? "" : copyLabel
					})
				]
			});
		}
		function ResponsiveCard({ visual, side, label }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				style: shell,
				"aria-label": label,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: layoutStyle,
					"data-testid": "image-generation-layout",
					"data-responsive-layout": "visual-prompt",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: side === void 0 ? {
							...visualStyle,
							maxWidth: "none"
						} : visualStyle,
						"data-testid": "image-generation-visual",
						children: visual
					}), side === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: sideStyle,
						"data-testid": "image-generation-prompt",
						children: side
					})]
				})
			});
		}
		function formatBytes(bytes) {
			if (bytes < 1e3) return `${String(bytes)} B`;
			if (bytes < 1e6) return `${(bytes / 1e3).toFixed(bytes < 1e4 ? 1 : 0)} KB`;
			return `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB`;
		}
		function formatMediaType(mediaType) {
			return mediaType === "image/jpeg" ? "JPEG" : mediaType.slice(6).toUpperCase();
		}
		function useImageLoader(sessionId, sessions) {
			const urls = (0, react.useRef)(/* @__PURE__ */ new Map());
			const pending = (0, react.useRef)(/* @__PURE__ */ new Map());
			const activeSession = (0, react.useRef)(sessionId);
			const disposed = (0, react.useRef)(false);
			activeSession.current = sessionId;
			(0, react.useEffect)(() => {
				disposed.current = false;
				return () => {
					disposed.current = true;
					for (const entry of urls.current.values()) URL.revokeObjectURL(entry.url);
					urls.current.clear();
				};
			}, []);
			(0, react.useEffect)(() => () => {
				for (const [key, entry] of urls.current) {
					if (entry.sessionId !== sessionId) continue;
					URL.revokeObjectURL(entry.url);
					urls.current.delete(key);
				}
			}, [sessionId]);
			return (0, react.useCallback)(async (attachment, original) => {
				const id = attachment.attachmentId;
				const exact = isOfficialDesktopShell() && original !== void 0 && id === `sha256:${original.sha256}` && attachment.mediaType === original.mediaType && attachment.bytes === original.bytes && attachment.width === original.width && attachment.height === original.height ? original : void 0;
				const key = `${sessionId}\u0000${id}\u0000${exact?.assetId ?? ""}`;
				const cached = urls.current.get(key);
				if (cached !== void 0) return cached.url;
				const inflight = pending.current.get(key);
				if (inflight !== void 0) return inflight;
				const request = (async () => {
					let blob;
					try {
						const binding = sessions.binding(sessionId);
						if (binding === void 0) throw new Error("Image session is unavailable");
						const result = await binding.session.readAttachment(attachment.attachmentId);
						if (!result.ok || result.value.attachment.attachmentId !== attachment.attachmentId) throw new Error("Image attachment could not be read");
						const bytes = result.value.data.slice().buffer;
						blob = new Blob([bytes], { type: result.value.attachment.mediaType });
					} catch (error) {
						if (exact === void 0 || disposed.current || activeSession.current !== sessionId) throw error;
						blob = await readOriginalBlob(sessionId, exact);
					}
					if (disposed.current || activeSession.current !== sessionId) throw new Error("Image view is no longer active");
					const url = URL.createObjectURL(blob);
					urls.current.set(key, {
						sessionId,
						url
					});
					return url;
				})().finally(() => {
					pending.current.delete(key);
				});
				pending.current.set(key, request);
				return request;
			}, [sessionId, sessions]);
		}
		function labels(t) {
			return {
				image: t("image"),
				open: t("open"),
				openNamed: (label) => t("openNamed", { name: label }),
				loading: t("loading"),
				loadFailed: t("loadFailed"),
				lightbox: {
					dialog: t("lightboxDialog"),
					close: t("lightboxClose"),
					zoomIn: t("lightboxZoomIn"),
					zoomOut: t("lightboxZoomOut"),
					reset: t("lightboxReset")
				}
			};
		}
		function errorState(block, t) {
			const code = block.error?.code;
			if (code === "ABORTED" || code === "ABORTED_BEFORE_DISPATCH" || code === "TOOL_ABORTED") return {
				title: t("canceled"),
				detail: t("canceledDetail"),
				retryable: true,
				recovery: void 0
			};
			const safe = safeImageFailure(block.content);
			const reauth = code === "OPENAI_CODEX_REAUTH_REQUIRED" || safe?.recovery === "account";
			return {
				title: t("failed"),
				detail: reauth ? t("reauthRequired") : safe?.message ?? t("imageUnknownFailure"),
				retryable: !reauth && (safe?.retryable ?? true),
				recovery: safe?.recovery
			};
		}
		function CodexImageToolView({ block, sessionId, t, sessions, configScope }) {
			const load = useImageLoader(sessionId, sessions);
			const actionsEnabled = useImageActionsEnabled(configScope);
			const sessionActions = useSessionActions(sessionId, sessions, configScope);
			const galleryLabels = (0, react.useMemo)(() => labels(t), [t]);
			const prompt = promptForImageToolBlock(block);
			const request = imageRequestForToolBlock(block);
			const decoded = (0, react.useMemo)(() => "kind" in block ? imagePresentationForResult(block) : void 0, [block]);
			if (!("kind" in block)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ResponsiveCard, {
				label: t(request?.operation === "edit" ? "imageEditing" : "generating"),
				visual: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						display: "grid",
						gap: 10
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: header,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(request?.operation === "edit" ? "imageEditing" : "generating") })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("progress", {
							style: progress,
							"aria-label": t(request?.operation === "edit" ? "imageEditing" : "generating")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: detail,
							children: t("generatingDetail")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: actionRow,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: action,
								disabled: sessionActions.pending !== null,
								"aria-busy": sessionActions.pending === "cancel",
								onClick: () => {
									sessionActions.cancel();
								},
								children: sessionActions.pending === "cancel" ? t("cancelingGeneration") : t("cancelGeneration")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionError, {
								visible: sessionActions.failed,
								t
							})]
						})
					]
				}),
				side: prompt === void 0 ? void 0 : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptPanel, {
					prompt,
					t
				})
			});
			if (block.isError) {
				const state = errorState(block, t);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ResponsiveCard, {
					label: state.title,
					visual: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						role: "status",
						style: {
							display: "grid",
							gap: 10
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: state.title }),
							state.detail === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: detail,
								children: state.detail
							}),
							contentText(block.content)?.includes("may still be processing") === true ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: detail,
								children: t("imageRequestUncertain")
							}) : null,
							state.recovery === "input" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: detail,
								children: t("imageInputRecovery")
							}) : null,
							state.recovery === "storage" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: detail,
								children: t("imageStorageRecovery")
							}) : null,
							request === void 0 || !actionsEnabled || !state.retryable ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: actionRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: action,
									disabled: sessionActions.pending !== null,
									"aria-busy": sessionActions.pending === "follow-up",
									onClick: () => {
										sessionActions.followUp(imageRequestFollowUp(request));
									},
									children: sessionActions.pending === "follow-up" ? t("actionSending") : t(request.operation === "edit" ? "retryImageEdit" : "retryGeneration")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionError, {
									visible: sessionActions.failed,
									t
								})]
							})
						]
					}),
					side: prompt === void 0 ? void 0 : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptPanel, {
						prompt,
						t
					})
				});
			}
			if (decoded === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: shell,
				role: "status",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("completed") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: detail,
					children: t("unknownResult")
				})]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImageResultCard, {
				decoded,
				sessionId,
				load,
				sessionActions,
				galleryLabels,
				actionsEnabled,
				t
			});
		}
		/** Render the same complete result controls in the independent answer tail. */
		function CodexImageTurnResult({ block, sessionId, sessions, t, configScope }) {
			const load = useImageLoader(sessionId, sessions);
			const actionsEnabled = useImageActionsEnabled(configScope);
			const sessionActions = useSessionActions(sessionId, sessions, configScope);
			const galleryLabels = (0, react.useMemo)(() => labels(t), [t]);
			const decoded = (0, react.useMemo)(() => imagePresentationForResult(block), [block]);
			if (decoded === void 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImageResultCard, {
				decoded,
				sessionId,
				load,
				sessionActions,
				galleryLabels,
				actionsEnabled,
				t
			});
		}
		function imageInputLabel(input) {
			if ("assetId" in input) return input.assetId;
			if ("attachment" in input) return input.attachment.name ?? String(input.attachment.attachmentId);
			return input.attachmentId;
		}
		function ImageEditForm({ decoded, actions, onClose, t }) {
			const [selected, setSelected] = (0, react.useState)(decoded.images.length === 1 ? "0" : "");
			const [instructions, setInstructions] = (0, react.useState)("");
			const [allowPreview, setAllowPreview] = (0, react.useState)(false);
			const mounted = (0, react.useRef)(true);
			(0, react.useEffect)(() => {
				mounted.current = true;
				return () => {
					mounted.current = false;
				};
			}, []);
			const image = selected === "" ? void 0 : decoded.images[Number(selected)];
			const previewOnly = image !== void 0 && image.original === void 0;
			const ready = image !== void 0 && instructions.trim().length > 0 && (!previewOnly || allowPreview);
			async function send() {
				if (!ready || image === void 0 || actions.pending !== null || image.original === void 0 && image.preview === void 0) return;
				const target = image.original === void 0 ? {
					attachmentId: String(image.preview.attachmentId),
					usePreview: true
				} : { assetId: image.original.assetId };
				if (await actions.followUp(imageRequestFollowUp({
					operation: "edit",
					prompt: instructions.trim(),
					edit: {
						target,
						references: []
					}
				})) && mounted.current) onClose();
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				"aria-label": t("editImage"),
				style: {
					display: "grid",
					gap: 8
				},
				onSubmit: (event) => {
					event.preventDefault();
					send();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: detail,
						children: [t("editTarget"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							"aria-label": t("editTarget"),
							value: selected,
							disabled: actions.pending !== null,
							style: {
								display: "block",
								width: "100%",
								maxWidth: "100%",
								minHeight: 32
							},
							onChange: (event) => {
								setSelected(event.currentTarget.value);
								setAllowPreview(false);
							},
							children: [decoded.images.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: t("selectEditTarget")
							}) : null, decoded.images.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
								value: String(index),
								children: [
									String(index + 1),
									". ",
									item.original?.name ?? item.preview?.name ?? t("image")
								]
							}, `${item.original?.assetId ?? item.preview?.attachmentId}:${index}`))]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: detail,
						children: [t("editInstructions"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							"aria-label": t("editInstructions"),
							value: instructions,
							maxLength: 3e4,
							rows: 3,
							style: {
								boxSizing: "border-box",
								display: "block",
								width: "100%",
								resize: "vertical",
								font: "inherit"
							},
							disabled: actions.pending !== null,
							onChange: (event) => {
								setInstructions(event.currentTarget.value);
							}
						})]
					}),
					previewOnly ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "status",
						style: detail,
						children: t("previewEditNotice")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: detail,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: allowPreview,
							disabled: actions.pending !== null,
							onChange: (event) => {
								setAllowPreview(event.currentTarget.checked);
							}
						}), t("choosePreviewEdit")]
					})] }) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: actionRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "submit",
							style: action,
							disabled: !ready || actions.pending !== null,
							children: actions.pending === null ? t("submitImageEdit") : t("actionSending")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: action,
							disabled: actions.pending !== null,
							onClick: onClose,
							children: t("cancelImageEdit")
						})]
					})
				]
			});
		}
		function ImageResultCard({ decoded, sessionId, load, sessionActions, galleryLabels, actionsEnabled, t }) {
			const [editing, setEditing] = (0, react.useState)(false);
			const loadPreview = (0, react.useCallback)((attachment) => load(attachment, decoded.images.find((image) => image.preview === attachment)?.original), [decoded.images, load]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ResponsiveCard, {
				label: t(decoded.edit === void 0 ? "completed" : "imageEdited"),
				visual: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: header,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(decoded.edit === void 0 ? "completed" : "imageEdited") })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexImageGallery, {
						images: decoded.images.flatMap((image) => image.preview === void 0 ? [] : [{ attachment: image.preview }]),
						load: loadPreview,
						align: "start",
						labels: galleryLabels
					}),
					decoded.images.some((image) => image.previewStatus === "unavailable") ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "status",
						style: detail,
						children: t("imagePreviewUnavailable")
					}) : null
				] }),
				side: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptPanel, {
						prompt: decoded.prompt,
						t
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: actionRow,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: action,
								disabled: !actionsEnabled || sessionActions.pending !== null,
								"aria-busy": sessionActions.pending === "follow-up",
								onClick: () => {
									sessionActions.followUp(imageRequestFollowUp(decoded.edit === void 0 ? {
										operation: "generate",
										prompt: decoded.prompt
									} : {
										operation: "edit",
										prompt: decoded.prompt,
										edit: decoded.edit
									}));
								},
								children: sessionActions.pending === "follow-up" ? t("actionSending") : t(decoded.edit === void 0 ? "regenerate" : "retryImageEdit")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: action,
								disabled: !actionsEnabled || sessionActions.pending !== null,
								"aria-busy": sessionActions.pending === "follow-up",
								onClick: () => {
									setEditing(true);
								},
								children: sessionActions.pending === "follow-up" ? t("actionSending") : t("editImage")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionError, {
								visible: sessionActions.failed,
								t
							})
						]
					}),
					decoded.edit === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: detail,
						children: t("editFrom", {
							source: imageInputLabel(decoded.edit.target),
							count: decoded.edit.references.length
						})
					}),
					editing && actionsEnabled ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ImageEditForm, {
						decoded,
						actions: sessionActions,
						onClose: () => {
							setEditing(false);
						},
						t
					}, JSON.stringify([sessionId, decoded.images.map((image) => [image.original?.assetId ?? null, image.preview?.attachmentId ?? null])])) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 8
						},
						children: decoded.images.flatMap((image, index) => {
							const preview = image.preview;
							const suffix = preview?.name ?? String(index + 1);
							const exactOriginal = image.original;
							const original = exactOriginal === void 0 ? [] : [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DownloadButton, {
								onDownload: (signal) => downloadOriginal(sessionId, exactOriginal, signal),
								t,
								label: decoded.images.length === 1 ? t("downloadOriginal") : t("downloadOriginalNamed", { name: exactOriginal.name })
							}, `${sessionId}:${JSON.stringify(exactOriginal)}:${index}:original`)];
							if (preview === void 0) return original;
							return [...original, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DownloadButton, {
								onDownload: async (signal) => {
									const url = await load(preview, exactOriginal);
									if (!signal.aborted) triggerDownload(url, preview.name ?? t("image"));
								},
								t,
								label: image.original === void 0 ? decoded.images.length === 1 ? t("download") : t("downloadNamed", { name: suffix }) : decoded.images.length === 1 ? t("downloadPreview") : t("downloadPreviewNamed", { name: suffix })
							}, `${sessionId}:${preview.attachmentId}:${index}:preview`)];
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", {
						style: {
							cursor: "pointer",
							color: "var(--dsw-alias-label-secondary)",
							fontSize: 13
						},
						children: t("imageDetails")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...detail,
							display: "grid",
							gap: 4,
							marginTop: 6
						},
						children: decoded.images.flatMap((image, index) => {
							const preview = image.preview;
							const original = image.original;
							const name = preview?.name ?? String(index + 1);
							if (original === void 0) return preview === void 0 ? [] : [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("imageDetail", {
								name,
								format: formatMediaType(preview.mediaType),
								width: preview.width,
								height: preview.height,
								size: formatBytes(preview.bytes)
							}) }, `${preview.attachmentId}:${index}`)];
							return [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("originalImageDetail", {
								name: original.name,
								format: formatMediaType(original.mediaType),
								width: original.width,
								height: original.height,
								size: formatBytes(original.bytes)
							}) }, `${original.assetId}:${index}:original`), preview === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("previewImageDetail", {
								format: formatMediaType(preview.mediaType),
								width: preview.width,
								height: preview.height,
								size: formatBytes(preview.bytes)
							}) }, `${preview.attachmentId}:${index}:preview`)];
						})
					})] })
				] })
			});
		}
		// src/client/CodexImageTurnTail.tsx
		/** Visible generated-image results after a completed conversation turn. */
		const resultStack = {
			display: "grid",
			gap: 12,
			minWidth: 0
		};
		/** Keep successful image results from this turn, including nested PTC calls. */
		function selectTurnImageResults(rows, closingSeq) {
			const images = [];
			for (const row of rows) {
				const pending = [row.root];
				const visited = /* @__PURE__ */ new Set();
				while (pending.length > 0) {
					const block = pending.pop();
					if (block === void 0 || visited.has(block.callId)) continue;
					visited.add(block.callId);
					if ("kind" in block && block.seq <= closingSeq && imagePresentationForResult(block) !== void 0) images.push(block);
					for (let index = block.subCalls.length - 1; index >= 0; index--) {
						const child = block.subCalls[index];
						if (child !== void 0) pending.push(child);
					}
				}
			}
			return images.sort((left, right) => left.seq - right.seq);
		}
		/** Put generated images in the independent answer tail, outside Turn-process disclosure. */
		function CodexImageTurnTail({ turn, seq, sessionId, useChat, sessions, configScope, t }) {
			const source = useChat((chat) => chat.nodes.turnDataSource(turn.turn, "tool-call"));
			const rows = (0, react.useSyncExternalStore)(source.subscribe, source.getSnapshot, source.getSnapshot);
			const results = (0, react.useMemo)(() => selectTurnImageResults(rows, seq), [rows, seq]);
			if (results.length === 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				"data-turn-image-results": "",
				"aria-label": t("completed"),
				style: resultStack,
				children: results.map((block) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexImageTurnResult, {
					block,
					sessionId,
					sessions,
					configScope,
					t
				}, block.callId))
			});
		}
		// src/client/OpenAICodexModelsCard.tsx
		/** Compact Models account entry with quota disclosure and shared configuration. */
		const buttonStyle$1 = {
			padding: "6px 14px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 999,
			background: "transparent",
			color: "inherit",
			font: "inherit",
			fontSize: 14,
			cursor: "pointer"
		};
		const secondaryStyle = {
			fontSize: 12,
			lineHeight: "18px",
			color: "var(--dsw-alias-label-secondary)"
		};
		const daybreakRowStyle = {
			display: "flex",
			alignItems: "flex-start",
			gap: 10,
			marginTop: 12,
			padding: "10px 12px",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 10,
			background: "var(--dsw-alias-bg-layer-2, transparent)"
		};
		function DaybreakToggle({ t, configScope }) {
			const subscribe = (listener) => configScope?.subscribe(listener) ?? (() => void 0);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, () => configScope?.getSnapshot(), () => configScope?.getSnapshot());
			const enabled = snapshot?.value?.enableDaybreakBlue === true;
			const writable = snapshot?.status === "ready" && snapshot.writable;
			const [busy, setBusy] = (0, react.useState)(false);
			const [feedback, setFeedback] = (0, react.useState)("idle");
			const toggle = async (value) => {
				if (configScope === void 0 || snapshot?.revision === void 0 || !writable || busy) return;
				setBusy(true);
				setFeedback("idle");
				try {
					const changed = await configScope.mutate([{
						op: "set",
						path: ["enableDaybreakBlue"],
						value
					}], snapshot.revision);
					setFeedback(changed && configScope.getSnapshot().value?.enableDaybreakBlue === value ? "saved" : "error");
				} catch {
					setFeedback("error");
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				style: daybreakRowStyle,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					type: "checkbox",
					"aria-label": t("enableDaybreakBlue"),
					checked: enabled,
					disabled: !writable || busy,
					onChange: (event) => {
						toggle(event.currentTarget.checked);
					}
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					style: {
						display: "flex",
						minWidth: 0,
						flexDirection: "column",
						gap: 2
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								fontSize: 14,
								lineHeight: "20px",
								fontWeight: 600
							},
							children: t("enableDaybreakBlue")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: secondaryStyle,
							children: t("enableDaybreakBlueHelp")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							role: "status",
							"aria-live": "polite",
							style: secondaryStyle,
							children: busy ? t("daybreakSaving") : feedback === "saved" ? t("daybreakSaved") : feedback === "error" ? t("daybreakSaveFailed") : ""
						})
					]
				})]
			});
		}
		/** Native modality contains keyboard focus and restores it to More settings on close. */
		function ConfigurationDialog({ t, configScope, onClose }) {
			const dialog = (0, react.useRef)(null);
			const titleId = (0, react.useId)();
			(0, react.useEffect)(() => {
				const element = dialog.current;
				element?.showModal();
				return () => {
					element?.close();
				};
			}, []);
			const close = () => {
				dialog.current?.close();
				onClose();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dialog", {
				ref: dialog,
				"aria-labelledby": titleId,
				onCancel: (event) => {
					event.preventDefault();
					close();
				},
				onKeyDown: (event) => {
					if (event.key === "Escape") {
						event.stopPropagation();
						event.preventDefault();
						close();
						return;
					}
					if (event.key !== "Tab") return;
					const focusable = Array.from(event.currentTarget.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], summary")).filter((element) => element.getClientRects().length > 0);
					const first = focusable[0];
					const last = focusable.at(-1);
					if (first === void 0 || last === void 0) return;
					if (event.shiftKey && document.activeElement === first) {
						event.preventDefault();
						last.focus();
					} else if (!event.shiftKey && document.activeElement === last) {
						event.preventDefault();
						first.focus();
					}
				},
				style: {
					boxSizing: "border-box",
					width: "min(720px, calc(100vw - 32px))",
					maxHeight: "calc(100dvh - 32px)",
					overflowY: "auto",
					padding: 20,
					border: "1px solid var(--dsw-alias-border-l2)",
					borderRadius: 12,
					background: "var(--dsw-alias-bg-layer-1, white)",
					color: "var(--dsw-alias-label-primary)",
					margin: "auto"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 12
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
							id: titleId,
							style: {
								margin: 0,
								fontSize: 18
							},
							children: t("moreSettingsTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							style: buttonStyle$1,
							onClick: close,
							children: t("closeSettings")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: secondaryStyle,
						children: t("settingsSaveHint")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAICodexConfiguration, {
						t,
						...configScope === void 0 ? {} : { scope: configScope }
					})
				]
			});
		}
		function OpenAICodexModelsCard({ t, account, configScope }) {
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [settingsOpen, setSettingsOpen] = (0, react.useState)(false);
			const detailsId = (0, react.useId)();
			const snapshot = (0, react.useSyncExternalStore)(account.subscribe, account.getSnapshot);
			const { status } = snapshot;
			const label = accountStatusLabel(status.status, t);
			(0, react.useEffect)(() => {
				if (status.status !== "signed-in") setExpanded(false);
			}, [status.status]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					border: "1px solid var(--dsw-alias-border-l2)",
					borderRadius: 12,
					padding: "12px 14px",
					color: "var(--dsw-alias-label-primary)"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							flexWrap: "wrap",
							gap: 10
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 14,
									lineHeight: "22px",
									fontWeight: 500
								},
								children: t("modelsProviderName")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								style: {
									...dotStyle(status.status),
									width: 8,
									height: 8
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								role: "status",
								style: {
									...secondaryStyle,
									flex: 1
								},
								children: label
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							...secondaryStyle,
							marginTop: 4
						},
						children: t("modelsProviderSupport")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { marginTop: 12 },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountManager, {
							t,
							store: account,
							snapshot,
							compact: true,
							quotaExpanded: expanded,
							quotaControlsId: detailsId,
							onToggleQuota: () => {
								setExpanded(!expanded);
							}
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DaybreakToggle, {
						t,
						configScope
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountFeedback, {
						t,
						snapshot,
						store: account
					}),
					expanded && status.status === "signed-in" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						id: detailsId,
						style: {
							borderTop: "1px solid var(--dsw-alias-border-l2)",
							marginTop: 12,
							paddingTop: 12
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UsageLimits, {
							t,
							usage: status.usage,
							heading: false,
							...status.quotaError === void 0 ? {} : { quotaError: status.quotaError }
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							...secondaryStyle,
							marginTop: 12
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("modelsAccountHelp") }),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setSettingsOpen(true);
								},
								style: {
									...buttonStyle$1,
									padding: 0,
									border: 0,
									fontSize: "inherit",
									textDecoration: "underline"
								},
								children: t("moreSettings")
							})
						]
					}),
					settingsOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigurationDialog, {
						t,
						...configScope === void 0 ? {} : { configScope },
						onClose: () => {
							setSettingsOpen(false);
						}
					})
				]
			});
		}
		// src/adaptive-task-contract.ts
		/** Shared task-level policy. Catalog facts are not account eligibility or price claims. */
		const ADAPTIVE_TASK_PATH = "/plugins/dsh-codex-connect/task";
		Object.freeze({
			model: "gpt-5.6-sol",
			effort: "medium"
		});
		function taskRecord(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		function taskRoute(value) {
			return taskRecord(value) && Object.keys(value).sort().join(",") === "effort,model" && typeof value.model === "string" && /^[a-z0-9][a-z0-9.-]{0,127}$/u.test(value.model) && typeof value.effort === "string" && /^[a-z0-9-]{1,32}$/u.test(value.effort);
		}
		/** Reject malformed server state instead of rendering a false active/available indication. */
		function decodeTaskState(value) {
			if (!taskRecord(value) || !Number.isSafeInteger(value.revision) || Number(value.revision) < 0 || ![
				"off",
				"auto",
				"manual",
				"stopped",
				"interrupted",
				"limit"
			].includes(String(value.mode)) || !Number.isSafeInteger(value.reserved) || Number(value.reserved) < 0 || !Number.isSafeInteger(value.maximumRequests) || Number(value.maximumRequests) < 1 || Number(value.maximumRequests) > 200 || Number(value.reserved) > Number(value.maximumRequests) || typeof value.canStart !== "boolean" || value.eligibility !== "not-probed" || value.current !== void 0 && !taskRoute(value.current) || value.requested !== void 0 && !taskRoute(value.requested) || value.unavailable !== void 0 && (typeof value.unavailable !== "string" || value.unavailable.length > 160) || !Array.isArray(value.capabilities) || value.capabilities.length > 16) return void 0;
			const ids = /* @__PURE__ */ new Set();
			for (const entry of value.capabilities) {
				if (!taskRecord(entry) || typeof entry.model !== "string" || ids.has(entry.model) || !Array.isArray(entry.efforts) || entry.efforts.length > 16 || entry.efforts.some((effort) => !taskRoute({
					model: entry.model,
					effort
				}))) return void 0;
				ids.add(entry.model);
			}
			if (value.delegation !== void 0) {
				const d = value.delegation;
				if (!taskRecord(d) || d.version !== 1 && d.version !== 2 || typeof d.idle !== "boolean" || typeof d.enabled !== "boolean" || typeof d.canDowngrade !== "boolean" || !Array.isArray(d.files) || d.files.length > 32 || d.files.some((file) => typeof file !== "string" || file.length > 512) || !Array.isArray(d.routes) || d.routes.length > 64 || d.routes.some((route) => !taskRoute(route)) || !Number.isSafeInteger(d.maxRequests) || Number(d.maxRequests) < 1 || Number(d.maxRequests) > 6 || !Number.isSafeInteger(d.timeoutMs) || Number(d.timeoutMs) < 1e3 || Number(d.timeoutMs) > 9e4 || !Array.isArray(d.runs) || d.runs.length > 32 || d.runs.some((run) => !taskRecord(run) || typeof run.id !== "string" || !/^[A-Za-z0-9_-]{16,80}$/u.test(run.id) || ![
					"prepared",
					"running",
					"settling",
					"succeeded",
					"failed",
					"cancelled",
					"interrupted"
				].includes(String(run.state)) || ![
					"pending",
					"failed",
					"verified"
				].includes(String(run.cleanup)) || ![
					"none",
					"pending",
					"recorded",
					"unknown"
				].includes(String(run.delivery)) || !Number.isSafeInteger(run.reserved) || Number(run.reserved) < 0 || Number(run.reserved) > 6)) return void 0;
			}
			return value;
		}
		// src/client/PublishedAdaptiveTaskControl.tsx
		/** Published entry: no activation UI while paused; existing tasks retain safety exits. */
		const words = {
			en: {
				button: "Existing task controls",
				title: "Existing task recovery",
				paused: "Automatic model choice and delegation are frozen. You can stop an existing task or continue manually. Its saved history and request counts are retained.",
				recoveryOnly: "This Harness version supports recovery of old tasks only. Automatic routing, resume and delegation are unavailable. Read the saved state, stop the task or take over manually; history and spent requests remain.",
				error: "Task state is unconfirmed. Read it again before taking another action. No operation is automatically retried.",
				busy: "Reading or applying…",
				counter: "Requests reserved",
				mode: "Recorded state",
				manual: "Take over manually",
				stop: "Stop this task",
				refresh: "Read state again",
				close: "Close"
			},
			zh: {
				button: "已有任务控制",
				title: "已有任务恢复",
				paused: "自动选模型和只读委派已冻结。已有任务可以停止或切回手动，历史记录和请求计数会保留。",
				recoveryOnly: "当前 Harness 版本仅支持旧任务恢复，不提供自动路由、自动续跑或委派。可以查看状态、停止或转手动；历史和已消耗请求计数不会清零。",
				error: "尚未确认任务状态。请重新读取后再操作；不会自动重试任何操作。",
				busy: "正在读取或应用…",
				counter: "已预留请求",
				mode: "已记录状态",
				manual: "切回手动",
				stop: "停止这项任务",
				refresh: "重新读取状态",
				close: "关闭"
			}
		};
		const buttonStyle = {
			minHeight: 36,
			padding: "5px 10px",
			borderRadius: 8,
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-1)",
			color: "inherit",
			cursor: "pointer"
		};
		function PublishedAdaptiveTaskControl(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskRecoveryControl, { ...props }, props.sessionId);
		}
		function TaskRecoveryControl({ sessionId, language = "en" }) {
			const text = words[language === "zh" ? "zh" : "en"];
			const [state, setState] = (0, react.useState)();
			const [failed, setFailed] = (0, react.useState)(false);
			const [busy, setBusy] = (0, react.useState)(false);
			const [opened, setOpened] = (0, react.useState)(false);
			const generation = (0, react.useRef)(0);
			const confirmedTask = (0, react.useRef)(false);
			const working = (0, react.useRef)(false);
			const controller = (0, react.useRef)();
			const dialog = (0, react.useRef)(null);
			const opener = (0, react.useRef)(null);
			const request = (0, react.useCallback)(async (action, revision) => {
				if (working.current || action !== void 0 && revision === void 0) return;
				working.current = true;
				const token = ++generation.current;
				const operation = new AbortController();
				controller.current?.abort();
				controller.current = operation;
				setBusy(true);
				setFailed(false);
				const timer = setTimeout(() => operation.abort(), 15e3);
				try {
					let decoded;
					for (let attempt = 0; attempt < (action === void 0 ? 3 : 1); attempt++) {
						const response = await fetch(action === void 0 ? `${ADAPTIVE_TASK_PATH}?sessionId=${encodeURIComponent(sessionId)}` : ADAPTIVE_TASK_PATH, {
							method: action === void 0 ? "GET" : "POST",
							credentials: "same-origin",
							signal: operation.signal,
							headers: {
								accept: "application/json",
								...action === void 0 ? {} : { "content-type": "application/json" }
							},
							...action === void 0 ? {} : { body: JSON.stringify({
								sessionId,
								action,
								revision,
								operationId: crypto.randomUUID()
							}) }
						});
						const missingRoute = response.status === 404 || response.status === 405;
						const body = missingRoute ? void 0 : await response.json();
						const missingRoot = response.status === 409 && typeof body === "object" && body !== null && "error" in body && body.error === "TASK_LIVE_ROOT_REQUIRED";
						if (action === void 0 && (missingRoot || missingRoute && !confirmedTask.current) && attempt < 2) {
							await new Promise((resolve, reject) => {
								const abort = () => {
									clearTimeout(wait);
									operation.signal.removeEventListener("abort", abort);
									reject(operation.signal.reason);
								};
								const wait = setTimeout(() => {
									operation.signal.removeEventListener("abort", abort);
									resolve();
								}, 250 * (attempt + 1));
								operation.signal.addEventListener("abort", abort, { once: true });
								if (operation.signal.aborted) abort();
							});
							continue;
						}
						if (action === void 0 && (missingRoute || missingRoot) && !confirmedTask.current) {
							if (token !== generation.current || operation.signal.aborted) return;
							setState(void 0);
							setOpened(false);
							return;
						}
						decoded = response.ok ? decodeTaskState(body) : void 0;
						break;
					}
					if (decoded === void 0) throw new Error("Unconfirmed task state");
					if (token !== generation.current || operation.signal.aborted) return;
					confirmedTask.current = decoded.mode !== "off";
					setState(decoded);
					if (decoded.mode === "off") setOpened(false);
				} catch {
					if (token === generation.current) {
						setState(void 0);
						setFailed(true);
					}
				} finally {
					clearTimeout(timer);
					if (token === generation.current) {
						working.current = false;
						setBusy(false);
					}
				}
			}, [sessionId]);
			(0, react.useEffect)(() => {
				request();
				return () => {
					generation.current++;
					controller.current?.abort();
					working.current = false;
				};
			}, [request]);
			(0, react.useEffect)(() => {
				if (opened) dialog.current?.showModal();
				return () => {
					dialog.current?.close();
				};
			}, [opened]);
			const close = () => {
				setOpened(false);
				opener.current?.focus();
			};
			if (state?.mode === "off" || state === void 0 && !failed && !opened) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				ref: opener,
				type: "button",
				style: buttonStyle,
				onClick: () => {
					setOpened(true);
					request();
				},
				children: text.button
			}), opened ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dialog", {
				ref: dialog,
				"aria-label": text.title,
				onCancel: (event) => {
					event.preventDefault();
					close();
				},
				style: {
					maxWidth: 520,
					width: "calc(100vw - 40px)",
					boxSizing: "border-box",
					maxHeight: "90vh",
					overflow: "auto",
					padding: 20,
					borderRadius: 12,
					border: "1px solid var(--dsw-alias-border-l2)",
					color: "var(--dsw-alias-label-primary)",
					background: "var(--dsw-alias-bg-layer-1)"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						style: {
							fontSize: 18,
							marginTop: 0
						},
						children: text.title
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: text.paused }),
					state?.unavailable === "TASK_HOST_RECOVERY_ONLY" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: text.recoveryOnly }) : null,
					busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "status",
						children: text.busy
					}) : null,
					failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						children: text.error
					}) : null,
					state !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
						text.mode,
						": ",
						state.mode,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("br", {}),
						text.counter,
						": ",
						state.reserved,
						" / ",
						state.maximumRequests
					] }) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 8
						},
						children: [
							state !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle,
								disabled: busy || failed,
								onClick: () => {
									request("manual", state.revision);
								},
								children: text.manual
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle,
								disabled: busy || failed,
								onClick: () => {
									request("stop", state.revision);
								},
								children: text.stop
							})] }) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle,
								disabled: busy,
								onClick: () => {
									request();
								},
								children: text.refresh
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								style: buttonStyle,
								onClick: close,
								children: text.close
							})
						]
					})
				]
			}) : null] });
		}
		// src/client/config-form.ts
		/**
		* The Host form validates its serialized schema in the browser. Codex Connect's
		* Host-only schema transforms cannot be rehydrated there, so read the same
		* accepted Host view through this package's browser-safe decoder. Writes still
		* use the Host form's ordered queue and revision checks.
		*/
		var OpenAICodexConfigForm = class {
			form;
			mirror;
			formSnapshot;
			mirrorSnapshot;
			projected;
			constructor(form, mirror) {
				this.form = form;
				this.mirror = mirror;
			}
			getSnapshot() {
				const form = this.form.getSnapshot();
				const mirror = this.mirror.getSnapshot();
				if (form === this.formSnapshot && mirror === this.mirrorSnapshot && this.projected !== void 0) return this.projected;
				this.formSnapshot = form;
				this.mirrorSnapshot = mirror;
				if (form.status === "ready") return this.projected = form;
				const mirrorStatus = mirror.status;
				if (mirror.view === void 0) return this.projected = mirrorStatus === "unavailable" ? {
					...form,
					status: "unavailable"
				} : form;
				const view = mirror.view.namespaces.find((candidate) => candidate.ns === OPENAI_CODEX_SETTINGS_NAMESPACE);
				if (view === void 0) return this.projected = {
					...form,
					status: "unavailable"
				};
				const value = decodeOpenAICodexSettings(view.value);
				if (value === void 0) return this.projected = {
					...form,
					status: "unavailable"
				};
				this.projected = {
					...form,
					status: "ready",
					value,
					base: view.base,
					user: view.user,
					revision: view.revision,
					writable: mirror.view.writable
				};
				return this.projected;
			}
			subscribe(listener) {
				const stopForm = this.form.subscribe(listener);
				const stopMirror = this.mirror.subscribe(listener);
				return () => {
					stopForm();
					stopMirror();
				};
			}
			mutate(ops, expectedRevision) {
				return this.form.mutate(ops, expectedRevision);
			}
			set(field, value) {
				return this.form.set(field, value);
			}
			unset(field) {
				return this.form.unset(field);
			}
		};
		// src/client/index.tsx
		/** Stable browser-plugin name. */
		const name = "dsh-codex-connect-client";
		/** Client services required by the Plugin configuration contribution. */
		const inject = [
			"slots",
			"locale",
			"connection",
			"remote",
			"remote.session",
			"configForms",
			"sessions"
		];
		/** Register account copy and the OpenAI Codex settings page. */
		function apply(ctx) {
			const namespace = "settings.openai-codex";
			const updater = new OpenAICodexUpdateStore(CODEX_CONNECT_VERSION);
			const account = new OpenAICodexAccountStore();
			ctx.effect(() => () => {
				account.dispose();
			}, "dsh-codex-connect: account observation");
			ctx.effect(() => {
				updater.refresh();
				return () => {
					updater.dispose();
				};
			}, "dsh-codex-connect: update checker");
			ctx.effect(() => ctx.locale.register(namespace, {
				zh,
				en
			}), "dsh-codex-connect: settings copy");
			const t = ctx.locale.bind(namespace);
			const configScope = new OpenAICodexConfigForm(ctx.configForms.get(OPENAI_CODEX_SETTINGS_NAMESPACE), ctx.configForms.describe());
			ctx.effect(() => ctx.configForms.whileServed([OPENAI_CODEX_SETTINGS_NAMESPACE], () => {
				const stopLegacy = ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
					name: "settings.plugins.tab",
					id: "codex-connect",
					order: 40,
					locale: namespace,
					label: () => t("title"),
					inject: () => ({
						t,
						configScope,
						updater,
						account,
						embedded: true
					})
				}, OpenAICodexPluginCard));
				const stopSection = ctx.slots.inject("settings.section", () => {
					if (ctx.slots.snapshot("factory:settings.section.view").length === 0) return [];
					return ctx.slots.register({
						name: "settings.section",
						id: "codex-connect",
						order: 40,
						locale: namespace,
						label: () => t("title"),
						inject: () => ({
							t,
							configScope,
							updater,
							account,
							embedded: false
						})
					}, OpenAICodexPluginCard);
				});
				return () => {
					stopSection();
					stopLegacy();
				};
			}), "dsh-codex-connect: settings page while served");
			ctx.slots.inject("settings.models.footer", () => ctx.slots.register({
				name: "settings.models.footer",
				id: "dsh-codex-connect-account",
				order: 100,
				inject: () => ({
					t,
					account,
					configScope
				})
			}, OpenAICodexModelsCard));
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "dsh-codex-connect-update",
				order: 40,
				locale: namespace,
				inject: () => ({ updater })
			}, OpenAICodexUpdateOverlay));
			ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
				name: "conversation.input.right",
				id: "codex-connect-task-models",
				order: 30,
				inject: () => ({ language: t("adaptiveTaskLanguage") })
			}, PublishedAdaptiveTaskControl));
			ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({
				name: "tool.call.toolview",
				key: "codex_connect_image_generate",
				locale: namespace,
				inject: () => ({
					sessions: ctx.sessions,
					configScope
				})
			}, CodexImageToolView));
			ctx.slots.inject("conversation.chat.turnTail", () => ctx.slots.register({
				name: "conversation.chat.turnTail",
				id: "codex-connect-generated-images",
				order: 20,
				locale: namespace,
				inject: () => ({
					sessions: ctx.sessions,
					configScope
				})
			}, CodexImageTurnTail));
			ctx.inject(["slots", "modelDirectories"], (scope) => {
				scope.slots.inject("conversation.input.right", () => scope.slots.register({
					name: "conversation.input.right",
					id: "openai-codex-fast-mode",
					order: 10,
					locale: namespace,
					inject: (sessionId) => ({
						directory: scope.modelDirectories.directoryFor(sessionId).store,
						account
					})
				}, OpenAICodexFastModeToggle));
				scope.slots.inject("conversation.input.right", () => scope.slots.register({
					name: "conversation.input.right",
					id: "openai-codex-quota",
					order: 20,
					locale: namespace,
					inject: (sessionId) => ({ directory: scope.modelDirectories.directoryFor(sessionId).store })
				}, OpenAICodexQuotaIndicator));
			});
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
