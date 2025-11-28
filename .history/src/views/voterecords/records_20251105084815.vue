<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="投票主题" prop="topicId">
        <el-select
          v-model="queryParams.topicId"
          placeholder="请选择投票主题"
          clearable
          size="small"
          style="width: 200px"
          @change="handleQuery"
        >
          <el-option
            v-for="topic in topicList"
            :key="topic.id"
            :label="topic.title"
            :value="topic.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="投票选项" prop="optionId">
        <el-select
          v-model="queryParams.optionId"
          placeholder="请选择投票选项"
          clearable
          size="small"
          style="width: 200px"
          @change="handleQuery"
        >
          <el-option
            v-for="option in optionList"
            :key="option.id"
            :label="option.content"
            :value="option.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="投票用户" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入投票用户标识"
          clearable
          size="small"
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="IP地址" prop="ipAddress">
        <el-input
          v-model="queryParams.ipAddress"
          placeholder="请输入IP地址"
          clearable
          size="small"
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="投票时间" prop="votedAt">
        <el-date-picker clearable size="small"
          v-model="queryParams.votedAt"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          style="width: 240px"
          @change="handleQuery"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['voterecords:records:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['voterecords:records:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['voterecords:records:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['voterecords:records:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordsList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="记录ID" align="center" prop="id" width="80" />
      <el-table-column label="投票主题" align="center" prop="topicTitle" min-width="150" />
      <el-table-column label="投票选项" align="center" prop="optionContent" min-width="150" />
      <el-table-column label="投票用户" align="center" prop="userName" width="120" />
      <el-table-column label="IP地址" align="center" prop="ipAddress" width="130" />
      <el-table-column label="用户代理" align="center" prop="userAgent" min-width="200" show-overflow-tooltip />
      <el-table-column label="投票时间" align="center" prop="votedAt" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.votedAt, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="150">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['voterecords:records:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['voterecords:records:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改投票记录对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="投票主题" prop="topicId">
          <el-select v-model="form.topicId" placeholder="请选择投票主题" style="width: 100%">
            <el-option
              v-for="topic in topicList"
              :key="topic.id"
              :label="topic.title"
              :value="topic.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="投票选项" prop="optionId">
          <el-select v-model="form.optionId" placeholder="请选择投票选项" style="width: 100%">
            <el-option
              v-for="option in optionList"
              :key="option.id"
              :label="option.content"
              :value="option.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="投票用户" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入投票用户标识" />
        </el-form-item>
        <el-form-item label="IP地址" prop="ipAddress">
          <el-input v-model="form.ipAddress" placeholder="请输入IP地址" />
        </el-form-item>
        <el-form-item label="用户代理" prop="userAgent">
          <el-input v-model="form.userAgent" type="textarea" placeholder="请输入用户代理信息" :rows="3" />
        </el-form-item>
        <el-form-item label="投票时间" prop="votedAt">
          <el-date-picker clearable size="small" style="width: 100%"
            v-model="form.votedAt"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择投票时间">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listRecords, getRecords, delRecords, addRecords, updateRecords, exportRecords } from "@/api/voterecords/records";
import { listTopics } from "@/api/votetopics/topics";
import { listOptions } from "@/api/voteoptions/options";

export default {
  name: "Records",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 投票记录表格数据
      recordsList: [],
      // 投票主题列表
      topicList: [],
      // 投票选项列表
      optionList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionId: null,
        userId: null,
        ipAddress: null,
        userAgent: null,
        votedAt: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        topicId: [
          { required: true, message: "投票主题不能为空", trigger: "change" }
        ],
        optionId: [
          { required: true, message: "投票选项不能为空", trigger: "change" }
        ],
        userId: [
          { required: true, message: "投票用户不能为空", trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.loadTopicList();
    this.loadOptionList();
    this.getList();
  },
  methods: {
    /** 加载投票主题列表 */
    loadTopicList() {
      listTopics({ pageSize: 1000 }).then(response => {
        console.log('主题API响应:', response);
        this.topicList = response.rows || [];
      }).catch(error => {
        console.error('加载主题列表失败:', error);
        // 使用模拟主题数据
        this.topicList = [
          { id: 1, title: '您最喜欢的编程语言是什么？' },
          { id: 2, title: '最佳前端框架评选' }
        ];
      });
    },

    /** 加载投票选项列表 */
    loadOptionList() {
      listOptions({ pageSize: 1000 }).then(response => {
        console.log('选项API响应:', response);
        this.optionList = response.rows || [];
        
        // 如果选项列表为空，使用模拟数据
        if (this.optionList.length === 0) {
          console.warn('选项列表为空，使用模拟数据');
          this.optionList = this.getMockOptions();
        }
      }).catch(error => {
        console.error('加载选项列表失败:', error);
        // 使用模拟选项数据
        this.optionList = this.getMockOptions();
      });
    },

    /** 获取模拟选项数据 */
    getMockOptions() {
      return [
        { id: 1, content: 'Python', topicId: 1 },
        { id: 2, content: 'JavaScript', topicId: 1 },
        { id: 3, content: 'Java', topicId: 1 },
        { id: 4, content: 'C++', topicId: 1 },
        { id: 5, content: 'Vue.js', topicId: 2 },
        { id: 6, content: 'React', topicId: 2 },
        { id: 7, content: 'Angular', topicId: 2 }
      ];
    },

    /** 查询投票记录列表 */
    getList() {
      this.loading = true;
      
      // 处理时间范围查询
      const queryParams = { ...this.queryParams };
      if (queryParams.votedAt && queryParams.votedAt.length === 2) {
        queryParams.beginVotedAt = queryParams.votedAt[0];
        queryParams.endVotedAt = queryParams.votedAt[1];
        delete queryParams.votedAt;
      }
      
      listRecords(queryParams).then(response => {
        // 处理数据，将ID转换为对应的文字
        this.recordsList = this.processRecordsData(response.rows);
        this.total = response.total;
        this.loading = false;
      }).catch(error => {
        console.error('获取记录列表失败:', error);
        this.loading = false;
      });
    },

    /** 处理记录数据，将ID转换为文字 */
    processRecordsData(records) {
      console.log('=== 开始处理记录数据 ===');
      console.log('原始记录:', records);
      console.log('主题列表:', this.topicList);
      console.log('选项列表:', this.optionList);
      
      const processed = records.map(record => {
        const topic = this.topicList.find(t => t.id == record.topicId);
        const option = this.optionList.find(o => o.id == record.optionId);
        
        console.log(`记录${record.id}: topicId=${record.topicId}, optionId=${record.optionId}`);
        console.log('匹配的主题:', topic);
        console.log('匹配的选项:', option);
        
        return {
          ...record,
          topicTitle: topic ? topic.title : `主题${record.topicId}`,
          optionContent: option ? option.content : `选项${record.optionId}`,
          userName: record.userId ? `用户${record.userId}` : '匿名用户'
        };
      });
      
      console.log('处理后的记录:', processed);
      console.log('=== 结束处理记录数据 ===');
      
      return processed;
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },

    // 表单重置
    reset() {
      this.form = {
        id: null,
        topicId: null,
        optionId: null,
        userId: null,
        ipAddress: null,
        userAgent: null,
        votedAt: null,
      };
      this.resetForm("form");
    },

    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },

    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionId: null,
        userId: null,
        ipAddress: null,
        userAgent: null,
        votedAt: null
      };
      this.handleQuery();
    },

    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },

    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加投票记录";
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids;
      getRecords(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改投票记录";
      });
    },

    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateRecords(this.form).then(response => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addRecords(this.form).then(response => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },

    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除投票记录编号为"' + ids + '"的数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return delRecords(ids);
        }).then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        })
    },

    /** 导出按钮操作 */
    handleExport() {
      const queryParams = { ...this.queryParams };
      
      // 处理时间范围
      if (queryParams.votedAt && queryParams.votedAt.length === 2) {
        queryParams.beginVotedAt = queryParams.votedAt[0];
        queryParams.endVotedAt = queryParams.votedAt[1];
        delete queryParams.votedAt;
      }
      
      this.$confirm('是否确认导出所有投票记录数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          return exportRecords(queryParams);
        }).then(response => {
          this.download(response.msg);
        })
    }
  }
};
</script>

<style scoped>
.el-select {
  width: 100%;
}
</style>