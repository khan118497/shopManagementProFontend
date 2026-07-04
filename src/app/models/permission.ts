import { Module } from "./module";

export interface Permission {

  module: Module;

  canRead: boolean;

  canCreate: boolean;

  canUpdate: boolean;

  canDelete: boolean;

}