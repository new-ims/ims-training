import { createMetadataKey, LogicFn, metadata, SchemaPath } from "@angular/forms/signals";

export const COPYABLE = createMetadataKey<boolean>();

export function copyable(path: SchemaPath<string>, copyable: LogicFn<string, boolean>) {
    metadata(path, COPYABLE, copyable);

}

export const LABEL = createMetadataKey<string>();

export function label(path: SchemaPath<string>, label: LogicFn<string, string>) {
    metadata(path, LABEL, label);
}

