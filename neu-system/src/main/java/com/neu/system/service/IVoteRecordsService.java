package com.neu.system.service;

import java.util.List;
import com.neu.common.core.domain.entity.VoteRecords;

/**
 * 投票记录Service接口
 * 
 * @author neuedu
 * @date 2025-10-20
 */
public interface IVoteRecordsService 
{
    /**
     * 查询投票记录
     * 
     * @param id 投票记录ID
     * @return 投票记录
     */
    public VoteRecords selectVoteRecordsById(Long id);

    /**
     * 查询投票记录列表
     * 
     * @param voteRecords 投票记录
     * @return 投票记录集合
     */
    public List<VoteRecords> selectVoteRecordsList(VoteRecords voteRecords);

    /**
     * 新增投票记录
     * 
     * @param voteRecords 投票记录
     * @return 结果
     */
    public int insertVoteRecords(VoteRecords voteRecords);

    /**
     * 修改投票记录
     * 
     * @param voteRecords 投票记录
     * @return 结果
     */
    public int updateVoteRecords(VoteRecords voteRecords);

    /**
     * 批量删除投票记录
     * 
     * @param ids 需要删除的投票记录ID
     * @return 结果
     */
    public int deleteVoteRecordsByIds(Long[] ids);

    /**
     * 删除投票记录信息
     * 
     * @param id 投票记录ID
     * @return 结果
     */
    public int deleteVoteRecordsById(Long id);
}
