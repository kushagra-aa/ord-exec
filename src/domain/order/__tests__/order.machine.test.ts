import { describe, expect, it } from "vitest";

import { DomainError } from "../order.errors";
import { canTransition, transitionState } from "../order.machine";
import { OrderState } from "../order.state";

describe("Order State Machine", () => {
  describe("canTransition()", () => {
    it("allows valid transitions", () => {
      expect(canTransition(OrderState.Pending, OrderState.Routing)).toBe(true);

      expect(canTransition(OrderState.Routing, OrderState.Building)).toBe(true);

      expect(canTransition(OrderState.Submitted, OrderState.Confirmed)).toBe(
        true,
      );
    });

    it("disallows invalid transitions", () => {
      expect(canTransition(OrderState.Pending, OrderState.Confirmed)).toBe(
        false,
      );

      expect(canTransition(OrderState.Routing, OrderState.Confirmed)).toBe(
        false,
      );

      expect(canTransition(OrderState.Building, OrderState.Routing)).toBe(
        false,
      );
    });

    it("disallows transitions from terminal states", () => {
      expect(canTransition(OrderState.Confirmed, OrderState.Failed)).toBe(
        false,
      );

      expect(canTransition(OrderState.Failed, OrderState.Pending)).toBe(false);
    });
  });

  describe("transitionState()", () => {
    it("returns next state for valid transitions", () => {
      const next = transitionState(OrderState.Pending, OrderState.Routing);

      expect(next).toBe(OrderState.Routing);
    });

    it("throws DomainError for invalid transitions", () => {
      expect(() =>
        transitionState(OrderState.Routing, OrderState.Confirmed),
      ).toThrow(DomainError);
    });

    it("throws when attempting transition from terminal state", () => {
      expect(() =>
        transitionState(OrderState.Confirmed, OrderState.Failed),
      ).toThrow(DomainError);
    });
  });
});
