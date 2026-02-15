import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type ScheduleItem = {
    id : Nat;
    title : Text;
    description : Text;
    startTime : Time.Time;
    endTime : Time.Time;
    createdAt : Time.Time;
  };

  module ScheduleItem {
    public func compare(a : ScheduleItem, b : ScheduleItem) : Order.Order {
      Int.compare(a.startTime, b.startTime);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let scheduleItems = Map.empty<Principal, Map.Map<Nat, ScheduleItem>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextItemId = 0;

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Schedule Item CRUD Functions
  public shared ({ caller }) func createScheduleItem(title : Text, description : Text, startTime : Time.Time, endTime : Time.Time) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create schedule items");
    };

    if (startTime >= endTime) {
      Runtime.trap("Start time must be before end time");
    };

    let item : ScheduleItem = {
      id = nextItemId;
      title;
      description;
      startTime;
      endTime;
      createdAt = Time.now();
    };

    let userSchedule = switch (scheduleItems.get(caller)) {
      case (null) {
        let newUserSchedule = Map.empty<Nat, ScheduleItem>();
        scheduleItems.add(caller, newUserSchedule);
        newUserSchedule;
      };
      case (?existing) { existing };
    };

    userSchedule.add(nextItemId, item);
    nextItemId += 1;
  };

  public query ({ caller }) func getScheduleItemsByDateRange(startRange : Time.Time, endRange : Time.Time) : async [ScheduleItem] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view their schedule");
    };

    switch (scheduleItems.get(caller)) {
      case (null) { [] };
      case (?userSchedule) {
        userSchedule.values().toArray().filter(
          func(item) {
            item.startTime >= startRange and item.endTime <= endRange
          }
        ).sort();
      };
    };
  };

  public shared ({ caller }) func updateScheduleItem(itemId : Nat, updatedItem : ScheduleItem) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update schedule items");
    };

    if (updatedItem.startTime >= updatedItem.endTime) {
      Runtime.trap("Start time must be before end time");
    };

    if (updatedItem.id != itemId) {
      Runtime.trap("Item ID mismatch");
    };

    switch (scheduleItems.get(caller)) {
      case (null) {
        Runtime.trap("No schedule items found for this user");
      };
      case (?userSchedule) {
        switch (userSchedule.get(itemId)) {
          case (null) {
            Runtime.trap("Schedule item not found");
          };
          case (?_) {
            userSchedule.add(itemId, updatedItem);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteScheduleItem(itemId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete schedule items");
    };

    switch (scheduleItems.get(caller)) {
      case (null) {
        Runtime.trap("No schedule items found for this user");
      };
      case (?userSchedule) {
        userSchedule.remove(itemId);
      };
    };
  };
};
