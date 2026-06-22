/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { URI } from '../../../../../base/common/uri.js';
import { CustomEditorModelManager } from '../../common/customEditorModelManager.js';
import { ICustomEditorModel } from '../../common/customEditor.js';

suite('CustomEditorModelManager', () => {

	ensureNoDisposablesAreLeakedInTestSuite();

	const resource = URI.parse('file:///some/file.fnf');
	const viewType = 'testViewType';

	function createFakeModel(): ICustomEditorModel {
		return { dispose: () => { } } as unknown as ICustomEditorModel;
	}

	test('add returns a reference for a model that resolves', async () => {
		const manager = new CustomEditorModelManager();
		const model = createFakeModel();
		const ref = await manager.add(resource, viewType, Promise.resolve(model));
		assert.strictEqual(ref.object, model);
		assert.strictEqual(await manager.get(resource, viewType), model);
		ref.dispose();
	});

	test('add cleans up the cache when the model fails to load so it can be retried', async () => {
		const manager = new CustomEditorModelManager();

		// First attempt fails (for example because the underlying file was deleted)
		await assert.rejects(manager.add(resource, viewType, Promise.reject(new Error('file not found'))));

		// The failed entry should have been removed so a fresh open is possible
		const model = createFakeModel();
		const ref = await manager.add(resource, viewType, Promise.resolve(model));
		assert.strictEqual(ref.object, model);
		ref.dispose();
	});
});
