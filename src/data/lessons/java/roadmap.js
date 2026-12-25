import runtime from "./runtime.js";
import values from "./values.js";
import operators from "./operators.js";
import arrays from "./arrays.js";
import wrappers from "./wrappers.js";
import objects from "./objects.js";
import constructors from "./constructors.js";
import polymorphism from "./polymorphism.js";
import dispatch from "./dispatch.js";
import defaults from "./defaults.js";
import nested from "./nested.js";
import immutability from "./immutability.js";
import solid from "./solid.js";
import strings from "./strings.js";
import unicode from "./unicode.js";
import patterns_text from "./patterns-text.js";
import generics from "./generics.js";
import bounds from "./bounds.js";
import errors from "./errors.js";
import trace from "./trace.js";
import resources from "./resources.js";
import tests from "./tests.js";
import collections from "./collections.js";
import iteration from "./iteration.js";
import ordering from "./ordering.js";
import list from "./list.js";
import arraylist from "./arraylist.js";
import linkedlist from "./linkedlist.js";
import cow from "./cow.js";
import set from "./set.js";
import hashset from "./hashset.js";
import treeset from "./treeset.js";
import map from "./map.js";
import hashing from "./hashing.js";
import linkedmap from "./linkedmap.js";
import treemap from "./treemap.js";
import specialmaps from "./specialmaps.js";
import concurrentmap from "./concurrentmap.js";
import queue from "./queue.js";
import priority from "./priority.js";
import blocking from "./blocking.js";
import lambdas from "./lambdas.js";
import functions from "./functions.js";
import optional from "./optional.js";
import streams from "./streams.js";
import grouping from "./grouping.js";
import parallel_streams from "./parallel-streams.js";
import dates from "./dates.js";
import threads from "./threads.js";
import races from "./races.js";
import locks from "./locks.js";
import dump from "./dump.js";
import atomics from "./atomics.js";
import coordination from "./coordination.js";
import locals from "./locals.js";
import pools from "./pools.js";
import async from "./async.js";
import composing from "./composing.js";
import recovery from "./recovery.js";
import memory from "./memory.js";
import gc_tools from "./gc-tools.js";
import loaders from "./loaders.js";
import io from "./io.js";
import nio from "./nio.js";
import serialization from "./serialization.js";
import reflection from "./reflection.js";
import jdbc from "./jdbc.js";
import modern from "./modern.js";
import records from "./records.js";
import virtual_workers from "./virtual-workers.js";

export const javaRoadmap = [
  { ...runtime, group: "Getting started" },
  { ...values, group: "Getting started" },
  { ...operators, group: "Getting started" },
  { ...arrays, group: "Getting started" },
  { ...wrappers, group: "Getting started" },
  { ...objects, group: "Objects & classes" },
  { ...constructors, group: "Objects & classes" },
  { ...polymorphism, group: "Objects & classes" },
  { ...dispatch, group: "Objects & classes" },
  { ...defaults, group: "Objects & classes" },
  { ...nested, group: "Objects & classes" },
  { ...immutability, group: "Objects & classes" },
  { ...solid, group: "Objects & classes" },
  { ...strings, group: "Strings & text" },
  { ...unicode, group: "Strings & text" },
  { ...patterns_text, group: "Strings & text" },
  { ...generics, group: "Generics" },
  { ...bounds, group: "Generics" },
  { ...errors, group: "Exceptions & debugging" },
  { ...trace, group: "Exceptions & debugging" },
  { ...resources, group: "Exceptions & debugging" },
  { ...tests, group: "Exceptions & debugging" },
  { ...collections, group: "Collections" },
  { ...iteration, group: "Collections" },
  { ...ordering, group: "Collections" },
  { ...list, group: "Collections", branch: "List" },
  { ...arraylist, group: "Collections", branch: "List" },
  { ...linkedlist, group: "Collections", branch: "List" },
  { ...cow, group: "Collections", branch: "List" },
  { ...set, group: "Collections", branch: "Set" },
  { ...hashset, group: "Collections", branch: "Set" },
  { ...treeset, group: "Collections", branch: "Set" },
  { ...map, group: "Collections", branch: "Map" },
  { ...hashing, group: "Collections", branch: "Map" },
  { ...linkedmap, group: "Collections", branch: "Map" },
  { ...treemap, group: "Collections", branch: "Map" },
  { ...specialmaps, group: "Collections", branch: "Map" },
  { ...concurrentmap, group: "Collections", branch: "Map" },
  { ...queue, group: "Collections", branch: "Queue & Deque" },
  { ...priority, group: "Collections", branch: "Queue & Deque" },
  { ...blocking, group: "Collections", branch: "Queue & Deque" },
  { ...lambdas, group: "Java 8 & streams" },
  { ...functions, group: "Java 8 & streams" },
  { ...optional, group: "Java 8 & streams" },
  { ...streams, group: "Java 8 & streams" },
  { ...grouping, group: "Java 8 & streams" },
  { ...parallel_streams, group: "Java 8 & streams" },
  { ...dates, group: "Java 8 & streams" },
  { ...threads, group: "Concurrency" },
  { ...races, group: "Concurrency" },
  { ...locks, group: "Concurrency" },
  { ...dump, group: "Concurrency" },
  { ...atomics, group: "Concurrency" },
  { ...coordination, group: "Concurrency" },
  { ...locals, group: "Concurrency" },
  { ...pools, group: "Concurrency", branch: "Tasks & futures" },
  { ...async, group: "Concurrency", branch: "Tasks & futures" },
  { ...composing, group: "Concurrency", branch: "Tasks & futures" },
  { ...recovery, group: "Concurrency", branch: "Tasks & futures" },
  { ...memory, group: "JVM internals" },
  { ...gc_tools, group: "JVM internals" },
  { ...loaders, group: "JVM internals" },
  { ...io, group: "I/O & metadata" },
  { ...nio, group: "I/O & metadata" },
  { ...serialization, group: "I/O & metadata" },
  { ...reflection, group: "I/O & metadata" },
  { ...jdbc, group: "I/O & metadata" },
  { ...modern, group: "Modern Java" },
  { ...records, group: "Modern Java" },
  { ...virtual_workers, group: "Modern Java" },
];
