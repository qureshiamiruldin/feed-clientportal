import { z } from 'zod';
import type { WorkspaceRepository } from '../../domain/repositories/WorkspaceRepository';
import type { WorkspaceDataSource } from '../datasources/workspaceRemote';
import {
  FeedModel, MappingModel, RunModel, SaveMappingModel, toFeed, toMapping, toRun, toUpload, toWorkspace, UploadModel, WorkspaceModel,
} from '../models/FeedModels';

export class WorkspaceRepositoryImpl implements WorkspaceRepository {
  constructor(private readonly ds: WorkspaceDataSource) {}

  listWorkspaces: WorkspaceRepository['listWorkspaces'] = async () => z.array(WorkspaceModel).parse(await this.ds.listWorkspaces()).map(toWorkspace);
  createWorkspace: WorkspaceRepository['createWorkspace'] = async (name) => toWorkspace(WorkspaceModel.parse(await this.ds.createWorkspace(name)));
  listFeeds: WorkspaceRepository['listFeeds'] = async (wid) => z.array(FeedModel).parse(await this.ds.listFeeds(wid)).map(toFeed);
  createFeed: WorkspaceRepository['createFeed'] = async (wid, input) => toFeed(FeedModel.parse(await this.ds.createFeed(wid, input)));
  getFeed: WorkspaceRepository['getFeed'] = async (fid) => toFeed(FeedModel.parse(await this.ds.getFeed(fid)));
  uploadSource: WorkspaceRepository['uploadSource'] = async (fid, file) => toUpload(UploadModel.parse(await this.ds.uploadSource(fid, file)));
  getMapping: WorkspaceRepository['getMapping'] = async (fid) => toMapping(MappingModel.parse(await this.ds.getMapping(fid)));
  saveMapping: WorkspaceRepository['saveMapping'] = async (fid, map) => {
    const m = SaveMappingModel.parse(await this.ds.saveMapping(fid, map));
    return { mapping: toMapping(m), run: m.run ? toRun(m.run) : null };
  };
  startRun: WorkspaceRepository['startRun'] = async (fid) => toRun(RunModel.parse(await this.ds.startRun(fid)));
  listRuns: WorkspaceRepository['listRuns'] = async (fid) => z.array(RunModel).parse(await this.ds.listRuns(fid)).map(toRun);
  downloadXml: WorkspaceRepository['downloadXml'] = async (fid) => z.instanceof(Blob).parse(await this.ds.downloadXml(fid));
}
