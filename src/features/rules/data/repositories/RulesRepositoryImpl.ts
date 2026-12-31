import type { RulesRepository } from '../../domain/repositories/RulesRepository';
import type { RulesDataSource } from '../datasources/rulesRemote';
import { PreviewModel, PublishModel, RulesStateModel, SuggestionsModel, toPreview, toPublish, toRulesState, toSuggestions, toVersions, VersionsModel } from '../models/RuleModels';

export class RulesRepositoryImpl implements RulesRepository {
  constructor(private readonly ds: RulesDataSource) {}

  get: RulesRepository['get'] = async (fid) => toRulesState(RulesStateModel.parse(await this.ds.get(fid)));
  saveDraft: RulesRepository['saveDraft'] = async (fid, set) => toRulesState(RulesStateModel.parse(await this.ds.saveDraft(fid, set)));
  discardDraft: RulesRepository['discardDraft'] = async (fid) => toRulesState(RulesStateModel.parse(await this.ds.discardDraft(fid)));
  preview: RulesRepository['preview'] = async (fid, req) => toPreview(PreviewModel.parse(await this.ds.preview(fid, req)));
  suggestions: RulesRepository['suggestions'] = async (fid, set) => toSuggestions(SuggestionsModel.parse(await this.ds.suggestions(fid, set)));
  publish: RulesRepository['publish'] = async (fid, note) => toPublish(PublishModel.parse(await this.ds.publish(fid, note)));
  versions: RulesRepository['versions'] = async (fid) => toVersions(VersionsModel.parse(await this.ds.versions(fid)));
  restore: RulesRepository['restore'] = async (fid, v) => toRulesState(RulesStateModel.parse(await this.ds.restore(fid, v)));
}
